"""
Gunicorn config — starts the availability monitor after the first worker forks.
"""
import os

workers = 1
threads = 4
timeout = 120
bind = f"0.0.0.0:{os.environ.get('PORT', '8000')}"
worker_class = "sync"


def post_fork(server, worker):
    """Called after gunicorn forks the worker process."""
    try:
        from backend.app import start_monitor
    except ImportError:
        from app import start_monitor
    start_monitor()
