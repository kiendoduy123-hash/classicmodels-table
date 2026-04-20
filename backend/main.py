from fastapi import FastAPI, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
import models
from database import SessionLocal, engine
from pydantic import BaseModel
from datetime import date
from decimal import Decimal
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai
import os
from sqlalchemy import text

# Initialize database
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="ClassicModels BI API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Pydantic Schemas ---
class CustomerSchema(BaseModel):
    customerNumber: int
    customerName: str
    contactFirstName: str
    contactLastName: str
    city: str
    country: str

    class Config:
        from_attributes = True

class OrderSchema(BaseModel):
    orderNumber: int
    orderDate: date
    status: str
    customerName: str

    class Config:
        from_attributes = True

class ProductSchema(BaseModel):
    productCode: str
    productName: str
    productLine: str
    quantityInStock: int
    buyPrice: float

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    prompt: str

# --- API Endpoints ---

@app.get("/")
def read_root():
    return {"message": "Welcome to ClassicModels BI API"}

@app.get("/customers/search", response_model=List[CustomerSchema])
def search_customers(q: str = Query(...), db: Session = Depends(get_db)):
    results = db.query(models.Customer).filter(
        (models.Customer.customerName.ilike(f"%{q}%")) |
        (models.Customer.contactFirstName.ilike(f"%{q}%")) |
        (models.Customer.contactLastName.ilike(f"%{q}%")) |
        (models.Customer.city.ilike(f"%{q}%"))
    ).all()
    return results

@app.get("/orders/search")
def search_orders(q: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Order, models.Customer.customerName)\
              .join(models.Customer, models.Order.customerNumber == models.Customer.customerNumber)
    
    if q:
        query = query.filter(
            (models.Order.status.ilike(f"%{q}%")) |
            (models.Customer.customerName.ilike(f"%{q}%"))
        )
    
    results = query.all()
    return [{"orderNumber": o[0].orderNumber, "orderDate": o[0].orderDate, "status": o[0].status, "customerName": o[1]} for o in results]

@app.get("/products/search", response_model=List[ProductSchema])
def search_products(q: str = Query(...), db: Session = Depends(get_db)):
    results = db.query(models.Product).filter(
        (models.Product.productName.ilike(f"%{q}%")) |
        (models.Product.productLine.ilike(f"%{q}%")) |
        (models.Product.productCode.ilike(f"%{q}%"))
    ).all()
    return results

@app.get("/stats/revenue-by-month")
def get_revenue_by_month(db: Session = Depends(get_db)):
    # Extract month/year and sum amounts from payments
    results = db.query(
        func.date_format(models.Payment.paymentDate, "%Y-%m").label("month"),
        func.sum(models.Payment.amount).label("revenue")
    ).group_by("month").order_by("month").all()
    
    return [{"month": r.month, "revenue": float(r.revenue)} for r in results]

@app.get("/stats/top-customers")
def get_top_customers(db: Session = Depends(get_db)):
    # Sum payments by customer
    results = db.query(
        models.Customer.customerName,
        func.sum(models.Payment.amount).label("revenue")
    ).join(models.Payment, models.Customer.customerNumber == models.Payment.customerNumber)\
     .group_by(models.Customer.customerName)\
     .order_by(func.sum(models.Payment.amount).desc())\
     .limit(5).all()
    
    return [{"customer": r.customerName, "revenue": float(r.revenue)} for r in results]

@app.get("/stats/product-distribution")
def get_product_distribution(db: Session = Depends(get_db)):
    # Count products by line
    results = db.query(
        models.Product.productLine,
        func.count(models.Product.productCode).label("count")
    ).group_by(models.Product.productLine).all()
    
    return [{"line": r.productLine, "count": r.count} for r in results]

@app.get("/stats/pivot-data")
def get_pivot_data(db: Session = Depends(get_db)):
    # Flattened data for Pivot Table: Customer, Year, Month, Category, Product, Total
    results = db.query(
        models.Customer.customerName,
        func.year(models.Order.orderDate).label("year"),
        func.date_format(models.Order.orderDate, "%Y-%m").label("month"),
        models.Product.productLine,
        models.Product.productName,
        func.sum(models.OrderDetail.quantityOrdered * models.OrderDetail.priceEach).label("total")
    ).join(models.Order, models.Customer.customerNumber == models.Order.customerNumber)\
     .join(models.OrderDetail, models.Order.orderNumber == models.OrderDetail.orderNumber)\
     .join(models.Product, models.OrderDetail.productCode == models.Product.productCode)\
     .group_by(models.Customer.customerName, "year", "month", models.Product.productLine, models.Product.productName).all()
    
    return [{"Customer": r.customerName, "Year": r.year, "Month": r.month, "Category": r.productLine, "Product": r.productName, "Revenue": float(r.total)} for r in results]

@app.post("/api/chat")
def chat_with_bot(request: ChatRequest, db: Session = Depends(get_db)):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return {"answer": "Tớ đang bị thiếu Gemini API Key (trong file .env). Bạn giúp tớ cập nhật khóa API để tớ có thể trả lời câu hỏi của bạn nhé!"}
    
    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        schema_info = """
        Database schema:
        customers(customerNumber, customerName, city, country, creditLimit)
        products(productCode, productName, productLine, quantityInStock, buyPrice)
        orders(orderNumber, orderDate, status, customerNumber)
        orderdetails(orderNumber, productCode, quantityOrdered, priceEach)
        payments(customerNumber, paymentDate, amount)
        """
        
        # Step 1: Text to SQL
        sql_prompt = schema_info + f"\nTạo ra 1 câu lệnh MySQL duy nhất (chỉ trả về chuỗi SQL, không bọc trong markdown ```sql) để giải quyết yêu cầu sau: {request.prompt}"
        sql_response = model.generate_content(sql_prompt)
        sql_query = sql_response.text.strip().replace("```sql", "").replace("```", "").strip()
        
        # Step 2: Execute SQL
        result = db.execute(text(sql_query)).fetchall()
        
        # Step 3: SQL to Text
        answer_prompt = f"Trả lời câu hỏi: '{request.prompt}'. Dựa trên Data thô từ DB: {result}. Hãy trả lời bằng tiếng Việt thân thiện, rõ ràng như 1 nhà phân tích."
        answer_response = model.generate_content(answer_prompt)
        
        return {"answer": answer_response.text}
    except Exception as e:
        return {"answer": f"Đã có sự cố trong quá trình phân tích CSDL: {str(e)}"}
