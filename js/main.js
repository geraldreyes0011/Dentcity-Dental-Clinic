(function () {
  "use strict";
  var CLINIC_MOBILE = "+639151502506";
  var CLINIC_EMAIL = "dencitydentalclinic@yahoo.com";

  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");
  var yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();

  /* Header shadow */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("open") && !e.target.closest(".nav") && !e.target.closest(".menu-btn")) setMenu(false);
  });

  /* Active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav ul a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a, i) {
          var on = sections[i] === en.target;
          a.classList.toggle("active", on);
          if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); ro.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* Lightbox */
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector("img");
  var lbCap = lb.querySelector("figcaption");
  var group = [], idx = 0, opener = null;
  function show(i) {
    idx = (i + group.length) % group.length;
    var it = group[idx];
    lbImg.src = it.getAttribute("data-src");
    lbImg.alt = it.querySelector("img").alt;
    lbCap.textContent = it.getAttribute("data-caption") || "";
  }
  function openLb(item) {
    group = Array.prototype.slice.call(item.closest("[data-lightbox-group]").querySelectorAll(".lb-item"));
    opener = item;
    show(group.indexOf(item));
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (opener) opener.focus();
  }
  document.querySelectorAll(".lb-item").forEach(function (it) {
    it.addEventListener("click", function () { openLb(it); });
  });
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(idx - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(idx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowLeft") show(idx - 1);
    else if (e.key === "ArrowRight") show(idx + 1);
    else if (e.key === "Tab") {
      var f = Array.prototype.slice.call(lb.querySelectorAll("button"));
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Appointment form */
  var form = document.getElementById("book-form");
  var status = document.getElementById("form-status");
  var dateIn = document.getElementById("f-date");
  var today = new Date();
  var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateIn.min = iso;
  var via = "sms";
  form.querySelectorAll('button[type="submit"]').forEach(function (b) {
    b.addEventListener("click", function () { via = b.getAttribute("data-via"); });
  });

  function setErr(id, msg) {
    var input = document.getElementById("f-" + id);
    document.getElementById("e-" + id).textContent = msg;
    input.classList.toggle("invalid", !!msg);
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    input.setAttribute("aria-describedby", "e-" + id);
    return !msg;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phone = form.phone.value.replace(/[\s-]/g, "");
    var date = form.date.value;
    var ok = true;
    ok = setErr("name", name.length < 2 ? "Please enter your name." : "") && ok;
    ok = setErr("phone", /^(\+?63|0)9\d{9}$/.test(phone) ? "" : "Please enter a PH mobile number, e.g. 0917 123 4567.") && ok;
    ok = setErr("date", !date ? "Please choose a date." : (date < iso ? "Please choose today or a later date." : "")) && ok;
    if (!ok) {
      status.textContent = "";
      var bad = form.querySelector(".invalid");
      if (bad) bad.focus();
      return;
    }
    var d = new Date(date + "T00:00:00");
    var nice = d.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    var body = "Hi Dentcity Dental Clinic! I'd like to request an appointment.\n" +
      "Name: " + name + "\n" +
      "Mobile: " + form.phone.value.trim() + "\n" +
      "Preferred date: " + nice + "\n" +
      "Treatment: " + form.service.value +
      (form.message.value.trim() ? "\nMessage: " + form.message.value.trim() : "");
    var url;
    if (via === "email") {
      url = "mailto:" + CLINIC_EMAIL + "?subject=" + encodeURIComponent("Appointment request – " + name) + "&body=" + encodeURIComponent(body);
      status.textContent = "Opening your email app with your request. Press send there to reach the clinic.";
    } else {
      var sep = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) ? "&" : "?";
      url = "sms:" + CLINIC_MOBILE + sep + "body=" + encodeURIComponent(body);
      status.textContent = "Opening your text messages with your request. Press send there. You can also call 0915 150 2506.";
    }
    window.location.href = url;
  });
})();
