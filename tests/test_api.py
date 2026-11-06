import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_home_page():
    response = client.get("/")
    assert response.status_code == 200
    assert "OmniFetch PRO" in response.text

def test_home_head():
    response = client.head("/")
    assert response.status_code == 200

def test_system_info():
    response = client.get("/api/system-info")
    assert response.status_code == 200
    data = response.json()
    assert data.get("app_name") == "OmniFetch PRO"
    assert "version" in data
    assert "supported_features" in data
    assert len(data["supported_features"]) > 0

def test_cookie_management_flow():
    # 1. Check status (initially clean or empty)
    res_status = client.get("/api/cookies/status")
    assert res_status.status_code == 200
    
    # 2. Save test Netscape cookies
    test_cookies = (
        "# Netscape HTTP Cookie File\n"
        ".instagram.com\tTRUE\t/\tTRUE\t1799999999\tsessionid\ttest_session_value\n"
        ".tiktok.com\tTRUE\t/\tTRUE\t1799999999\tsid_guard\ttest_guard_value\n"
    )
    res_save = client.post("/api/cookies/save-text", json={"cookies_text": test_cookies})
    assert res_save.status_code == 200
    save_data = res_save.json()
    assert save_data.get("success") is True
    assert save_data.get("details", {}).get("total_cookies") == 2
    
    # 3. Verify status reflects active cookies
    res_status2 = client.get("/api/cookies/status")
    assert res_status2.status_code == 200
    assert res_status2.json().get("active") is True
    
    # 4. Delete cookies
    res_del = client.delete("/api/cookies")
    assert res_del.status_code == 200
    
    # 5. Verify status is no longer active
    res_status3 = client.get("/api/cookies/status")
    assert res_status3.status_code == 200
    assert res_status3.json().get("active") is False

def test_doh_diagnostics():
    response = client.post("/api/doh/test", json={"provider": "google", "domain": "instagram.com"})
    assert response.status_code == 200
    data = response.json()
    assert data.get("provider") == "google"
    assert "latency_ms" in data
    assert "status" in data

def test_cache_purge():
    response = client.post("/api/cache/purge")
    assert response.status_code == 200
    data = response.json()
    assert data.get("success") is True
    assert "bytes_freed" in data

def test_whatsapp_sniffer_synthetic():
    response = client.post(
        "/api/inspect",
        json={"url": "https://web.whatsapp.com/status/blob:https://web.whatsapp.com/test-uuid-1234"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data.get("platform") == "WhatsApp"
    assert len(data.get("items", [])) > 0

def test_hls_inspect_validation():
    # Testing invalid/empty url rejection
    response = client.post("/api/hls/inspect", json={"url": "invalid-url"})
    assert response.status_code == 200
    data = response.json()
    assert data.get("success") is False
    assert "error" in data
