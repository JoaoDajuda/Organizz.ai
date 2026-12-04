import smtplib
import ssl
import os
from pathlib import Path
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))

EMAIL_REMETENTE = (os.getenv("EMAIL_REMETENTE") or "").strip()
EMAIL_SENHA = (os.getenv("EMAIL_SENHA") or "").strip().replace(" ", "")


class EmailConfigurationError(RuntimeError):
    pass

def enviar_email(destinatario: str, assunto: str, corpo_html: str):
    if not EMAIL_REMETENTE or not EMAIL_SENHA:
        raise EmailConfigurationError(
            "Defina EMAIL_REMETENTE e EMAIL_SENHA em BACKEND/.env."
        )

    mensagem = MIMEMultipart("alternative")
    mensagem["Subject"] = assunto
    mensagem["From"] = EMAIL_REMETENTE
    mensagem["To"] = destinatario
    mensagem.attach(MIMEText(corpo_html, "html"))

    contexto = ssl.create_default_context()
    with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=contexto) as server:
        server.login(EMAIL_REMETENTE, EMAIL_SENHA)
        server.sendmail(EMAIL_REMETENTE, destinatario, mensagem.as_string())