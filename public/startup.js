// Deliberately independent from the bundled module: this can report a missing
// entry bundle or an exception before the 3D application has initialized.
(() => {
  let failed = false;

  function showFailure(detail) {
    const status = document.getElementById("startup-status");
    if (!status || failed) return;
    failed = true;

    // A partially initialized welcome dialog must not cover the error.
    const welcome = document.querySelector(".welcome[open]");
    if (welcome) welcome.close();

    document.getElementById("startup-title").textContent = "דגם המקדש לא הצליח להיטען";
    document.getElementById("startup-hint").textContent =
      "נסו לסגור ולפתוח את התוסף. אם הבעיה נמשכת, העתיקו את הודעת השגיאה ושלחו אותה למפתח.";
    const error = document.getElementById("startup-error");
    error.textContent = String(detail || "Unknown startup error").slice(0, 1000);
    error.hidden = false;
  }

  window.addEventListener("error", (event) => {
    if (event.target instanceof HTMLScriptElement) {
      if (event.target.type === "module") showFailure("Failed to load the application module");
    } else if (event instanceof ErrorEvent) {
      showFailure(event.error?.message || event.message);
    }
  }, true);

  window.addEventListener("unhandledrejection", (event) => {
    showFailure(event.reason?.message || event.reason);
  });

  // The application entry runs synchronously through the first frame. If it
  // never ran or didn't complete, keep the fallback visible even without a
  // detailed browser error (for example a blocked module).
  window.addEventListener("load", () => {
    if (document.getElementById("startup-status")) {
      showFailure("Application did not complete startup");
    }
  }, { once: true });
})();
