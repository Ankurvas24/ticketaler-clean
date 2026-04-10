"""
autocheckout.py — REMOVED
==========================
Auto-checkout has been intentionally removed from this build.
TicketAlert is a notification-only service: it monitors ticket availability
and alerts you the moment tickets go on sale. You complete the purchase manually.

This stub exists only to prevent ImportError in app.py.
"""


def trigger_auto_checkout(*args, **kwargs):
    """No-op. Auto-checkout is not implemented in this build."""
    pass


def claim_slot(*args, **kwargs):
    return None


def get_session(*args, **kwargs):
    return {"status": "idle", "message": "Auto-checkout not available"}


def get_session_for_device(*args, **kwargs):
    return {"status": "idle", "message": "Auto-checkout not available", "session_id": None}


def inject_otp(*args, **kwargs):
    pass


def start_worker():
    pass
