/* ویرایشگر متن مقالهٔ مجله — contenteditable سبک با نوار ابزار.
   خروجی HTML هنگام ثبت به سرور می‌رود و آنجا با allowlist پاک‌سازی می‌شود. */
(function () {
  "use strict";

  var editor = document.getElementById("mag-editor");
  var toolbar = document.getElementById("mag-toolbar");
  var input = document.getElementById("mag-body-input");
  var form = document.getElementById("article-form");
  if (!editor || !toolbar || !input || !form) return;

  /* ---------- همگام‌سازی با فرم ---------- */
  form.addEventListener("submit", function () {
    input.value = editor.innerHTML;
  });

  /* ---------- تمرکز روی ویرایشگر برای فرمان‌ها ---------- */
  function focusEditor() {
    editor.focus();
  }

  function exec(cmd, val) {
    focusEditor();
    try {
      document.execCommand(cmd, false, val || null);
    } catch (e) {
      /* نسخه‌های قدیمی مرورگر */
    }
  }

  /* ---------- دکمه‌های ساده ---------- */
  toolbar.addEventListener("click", function (event) {
    var btn = event.target.closest("button");
    if (!btn) return;
    event.preventDefault();

    var cmd = btn.getAttribute("data-cmd");
    if (cmd) {
      var val = btn.getAttribute("data-val");
      if (cmd === "formatBlock") {
        /* در بعضی مرورگرها تیتر باید با تگ کامل بیاید */
        exec("formatBlock", "<" + val + ">");
      } else {
        exec(cmd, val);
      }
      return;
    }

    var act = btn.getAttribute("data-act");
    if (act === "link") {
      var url = window.prompt("نشانی لینک (مثلاً /arzyabi/ یا https://…):");
      if (!url) return;
      if (!/^(https?:\/\/|\/|mailto:|tel:)/i.test(url)) {
        window.alert("نشانی باید با http:// یا / شروع شود.");
        return;
      }
      focusEditor();
      var selected = String(window.getSelection());
      if (selected) {
        exec("createLink", url);
      } else {
        exec("insertHTML", '<a href="' + url.replace(/"/g, "&quot;") + '">' + url + "</a>");
      }
      return;
    }

    if (act === "image") {
      var src = window.prompt("نشانی تصویر (مسیر داخلی مثل /magazine/covers/x.jpg یا https://…):");
      if (!src) return;
      if (!/^(https?:\/\/|\/)/i.test(src)) {
        window.alert("نشانی باید با https:// یا / شروع شود.");
        return;
      }
      var alt = window.prompt("متن جایگزین تصویر (alt):") || "تصویر مقاله";
      exec(
        "insertHTML",
        '<figure><img src="' + src.replace(/"/g, "&quot;") + '" alt="' + alt.replace(/"/g, "&quot;") +
          '" loading="lazy"><figcaption>' + alt + "</figcaption></figure><p></p>"
      );
      return;
    }

    if (act === "quote") {
      exec("formatBlock", "<blockquote>");
      return;
    }

    if (act === "table") {
      exec(
        "insertHTML",
        "<table><thead><tr><th>ستون ۱</th><th>ستون ۲</th><th>ستون ۳</th></tr></thead>" +
          "<tbody><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>" +
          "<tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table><p></p>"
      );
      return;
    }
  });

  /* ---------- میان‌برهای کیبورد: Ctrl+B / Ctrl+I ---------- */
  editor.addEventListener("keydown", function (event) {
    if (!(event.ctrlKey || event.metaKey)) return;
    var key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      exec("bold");
    } else if (key === "i") {
      event.preventDefault();
      exec("italic");
    }
  });

  /* ---------- چسبیدن متن از Word/کپی‌پاست: فقط متن ساده نماند،
       اما تگ‌های اضافه توسط سرور حذف می‌شوند؛ اینجا فقط Enter ساده ---------- */
  editor.addEventListener("paste", function () {
    /* اجازه می‌دهیم مرورگر طبیعی paste کند؛ پاک‌سازی نهایی سمت سرور است */
  });
})();
