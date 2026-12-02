"""Cliente HTTP mínimo para a API da Pluggy.

Usa apenas a biblioteca padrão (urllib) para não adicionar dependências ao
backend. As credenciais ficam exclusivamente no servidor, vindas do ambiente:

    PLUGGY_CLIENT_ID
    PLUGGY_CLIENT_SECRET
    PLUGGY_API_URL (opcional, padrão https://api.pluggy.ai)

Referência: https://docs.pluggy.ai
"""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from threading import Lock
from typing import Any, Optional

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

DEFAULT_API_URL = "https://api.pluggy.ai"
# A apiKey da Pluggy vale 2h; renovamos um pouco antes para evitar corrida.
API_KEY_TTL_SECONDS = 110 * 60


class PluggyError(Exception):
    """Erro retornado pela Pluggy ou falha de comunicação com a API."""

    def __init__(
        self,
        message: str,
        status_code: Optional[int] = None,
        code: Optional[str] = None,
        payload: Optional[dict[str, Any]] = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code
        self.payload = payload or {}

    def __str__(self) -> str:  # pragma: no cover - trivial
        if self.status_code:
            return f"{self.message} (HTTP {self.status_code})"
        return self.message


def configurado() -> bool:
    """Indica se as credenciais da Pluggy estão presentes no ambiente."""
    return bool(os.getenv("PLUGGY_CLIENT_ID") and os.getenv("PLUGGY_CLIENT_SECRET"))


class PluggyClient:
    """Wrapper síncrono para os endpoints usados pelo Organizz.ai.

    O cliente é barato de instanciar: a apiKey é cacheada no nível da classe
    para ser compartilhada entre instâncias e requisições.
    """

    _api_key: Optional[str] = None
    _api_key_expires_at: float = 0.0
    _lock = Lock()

    def __init__(self, api_url: Optional[str] = None) -> None:
        self.api_url = (api_url or os.getenv("PLUGGY_API_URL") or DEFAULT_API_URL).rstrip("/")
        self.client_id = os.getenv("PLUGGY_CLIENT_ID")
        self.client_secret = os.getenv("PLUGGY_CLIENT_SECRET")

    # ------------------------------------------------------------------ #
    # HTTP
    # ------------------------------------------------------------------ #
    def _request(
        self,
        method: str,
        path: str,
        *,
        api_key: Optional[str] = None,
        body: Optional[dict[str, Any]] = None,
        params: Optional[dict[str, Any]] = None,
        timeout: int = 30,
    ) -> Any:
        url = f"{self.api_url}{path}"
        if params:
            limpos = {k: v for k, v in params.items() if v is not None}
            if limpos:
                url = f"{url}?{urllib.parse.urlencode(limpos)}"

        data = None
        headers = {"Accept": "application/json"}
        if body is not None:
            data = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"
        if api_key:
            headers["X-API-KEY"] = api_key

        request = urllib.request.Request(url, data=data, headers=headers, method=method)

        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                raw = response.read().decode("utf-8")
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as exc:
            raw = exc.read().decode("utf-8", errors="replace")
            payload: dict[str, Any] = {}
            try:
                payload = json.loads(raw) if raw else {}
            except json.JSONDecodeError:
                payload = {"message": raw}
            message = payload.get("message") or f"Erro HTTP {exc.code} na Pluggy"
            raise PluggyError(
                message,
                status_code=exc.code,
                code=payload.get("code"),
                payload=payload,
            ) from exc
        except urllib.error.URLError as exc:
            raise PluggyError(f"Falha de conexão com a Pluggy: {exc.reason}") from exc
        except TimeoutError as exc:
            raise PluggyError("Tempo esgotado ao chamar a Pluggy") from exc

    # ------------------------------------------------------------------ #
    # Autenticação
    # ------------------------------------------------------------------ #
    def _get_api_key(self) -> str:
        if not self.client_id or not self.client_secret:
            raise PluggyError(
                "PLUGGY_CLIENT_ID e PLUGGY_CLIENT_SECRET não configurados no backend"
            )

        with self._lock:
            agora = time.time()
            if self._api_key and agora < self._api_key_expires_at:
                return self._api_key

            resposta = self._request(
                "POST",
                "/auth",
                body={"clientId": self.client_id, "clientSecret": self.client_secret},
            )
            api_key = resposta.get("apiKey") if isinstance(resposta, dict) else None
            if not api_key:
                raise PluggyError("A Pluggy não retornou apiKey na autenticação")

            type(self)._api_key = api_key
            type(self)._api_key_expires_at = agora + API_KEY_TTL_SECONDS
            return api_key

    # ------------------------------------------------------------------ #
    # Connect / Item
    # ------------------------------------------------------------------ #
    def create_connect_token(self, client_user_id: Optional[str] = None) -> dict[str, Any]:
        """Cria o token de 30 min que o widget usa no frontend.

        `client_user_id` amarra o item ao usuário do Organizz.ai. Na hora de
        salvar o item conferimos esse valor para impedir que alguém vincule a
        conta de outra pessoa ao próprio usuário.
        """
        body: dict[str, Any] = {}
        if client_user_id is not None:
            body["options"] = {"clientUserId": str(client_user_id)}

        return self._request(
            "POST",
            "/connect_token",
            api_key=self._get_api_key(),
            body=body,
        )

    def get_item(self, item_id: str) -> dict[str, Any]:
        item = urllib.parse.quote(str(item_id), safe="")
        return self._request("GET", f"/items/{item}", api_key=self._get_api_key())

    def delete_item(self, item_id: str) -> None:
        item = urllib.parse.quote(str(item_id), safe="")
        self._request("DELETE", f"/items/{item}", api_key=self._get_api_key())

    # ------------------------------------------------------------------ #
    # Dados
    # ------------------------------------------------------------------ #
    def list_accounts(self, item_id: str) -> list[dict[str, Any]]:
        resposta = self._request(
            "GET",
            "/accounts",
            api_key=self._get_api_key(),
            params={"itemId": item_id},
        )
        if isinstance(resposta, list):
            return resposta
        return resposta.get("results", []) if isinstance(resposta, dict) else []

    def list_transactions(
        self,
        account_id: str,
        *,
        date_from: Optional[str] = None,
        date_to: Optional[str] = None,
        max_pages: int = 20,
    ) -> list[dict[str, Any]]:
        """Lista transações da conta com paginação por cursor.

        O endpoint atual é `/v2/transactions` (o `/transactions` antigo está
        deprecated até 31/12/2026). Cada página traz até 500 transações.
        """
        params: dict[str, Any] = {"accountId": account_id}
        if date_from:
            params["dateFrom"] = date_from
        if date_to:
            params["dateTo"] = date_to

        resultados: list[dict[str, Any]] = []
        after: Optional[str] = None

        for _ in range(max_pages):
            page_params = dict(params)
            if after:
                page_params["after"] = after

            resposta = self._request(
                "GET",
                "/v2/transactions",
                api_key=self._get_api_key(),
                params=page_params,
            )

            if isinstance(resposta, list):
                resultados.extend(resposta)
                break

            resultados.extend(resposta.get("results", []))
            after = resposta.get("next")
            if not after:
                break

        return resultados
