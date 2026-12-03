from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from fastapi.security import OAuth2PasswordBearer
from dotenv import load_dotenv
import os

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
TIMER = int(os.getenv("TIMER"))

app = FastAPI()

bcrypt_context = CryptContext(schemes=["bcrypt"], deprecated=["auto"])
oauth2_schema = OAuth2PasswordBearer(tokenUrl="auth/login_form")

from auth_routes import auth_router
from agendas_routes import agenda_router
from compromissos_routes import compromissos_router
from math_routes import math_router, add_router, sub_router
from onboarding_routes import onboarding_router
from valores_routes import valores_router
from openfinance_routes import openfinance_router

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID", "X-Error-Code"],
)

app.include_router(auth_router)
app.include_router(agenda_router)
app.include_router(compromissos_router)
app.include_router(valores_router)
app.include_router(onboarding_router)
app.include_router(openfinance_router)
app.include_router(math_router)
app.include_router(add_router)
app.include_router(sub_router)