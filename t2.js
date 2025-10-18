(function () {

    var cart = [];
    var activeCategory = "همه";
    var priceRange = "all";
    var searchQuery = "";
    var sortMode = "default";


    function q(selector, ctx) {
      return (ctx || document).querySelector(selector);
    }
    function qAll(selector, ctx) {
      return Array.prototype.slice.call(
        (ctx || document).querySelectorAll(selector)
      );
    }
    function formatPrice(n) {
      return n.toLocaleString("fa-IR") + " تومان";
    }
    function parsePriceText(text) {
      return parseInt((text || "").toString().replace(/[^0-9]/g, "")) || 0;
    }


    function buildCategoryFilters() {
      var cards = qAll(".card[data-category]");
      var cats = [];
      cards.forEach(function (c) {
        var cat = c.getAttribute("data-category");
        if (cats.indexOf(cat) === -1) cats.push(cat);
      });
      var root = q("#categoryFilters");
      root.innerHTML = "";
      
      var allBtn = document.createElement("button");
      allBtn.className = "filter-btn active";
      allBtn.textContent = "همه";
      allBtn.dataset.cat = "همه";
      allBtn.addEventListener("click", function () {
        activeCategory = "همه";
        updateActiveCategory();
        applyFilters();
      });
      root.appendChild(allBtn);
      cats.forEach(function (cat) {
        var btn = document.createElement("button");
        btn.className = "filter-btn";
        btn.textContent = cat;
        btn.dataset.cat = cat;
        btn.addEventListener("click", function () {
          activeCategory = cat;
          updateActiveCategory();
          applyFilters();
        });
        root.appendChild(btn);
      });
    }
    function updateActiveCategory() {
      qAll(".filter-btn").forEach(function (b) {
        b.classList.toggle("active", b.dataset.cat === activeCategory);
      });
    }

    function applyFilters() {
      var cards = qAll(".card[data-price]");
      cards.forEach(function (card) {
        var cat = card.getAttribute("data-category");
        var price = parseInt(card.getAttribute("data-price"), 10) || 0;
       
        var catMatch = activeCategory === "همه" || cat === activeCategory;
       
        var priceMatch = true;
        if (priceRange === "under100") priceMatch = price < 100000;
        else if (priceRange === "100to200")
          priceMatch = price >= 100000 && price <= 200000;
        else if (priceRange === "above200") priceMatch = price > 200000;
        
        var text = (
          card.querySelector(".title").textContent +
          " " +
          (card.querySelector(".desc")
            ? card.querySelector(".desc").textContent
            : "")
        ).toLowerCase();
        var qMatch =
          !searchQuery || text.indexOf(searchQuery.toLowerCase()) !== -1;
      
        card.style.display = catMatch && priceMatch && qMatch ? "" : "none";
      });
      applySort();
    }

    function applySort() {
      var container = q("#productList");
      var cards = qAll(".card").filter(function (c) {
        return c.style.display !== "none";
      });
      if (sortMode === "price-asc")
        cards.sort(function (a, b) {
          return (
            parseInt(a.getAttribute("data-price")) -
            parseInt(b.getAttribute("data-price"))
          );
        });
      else if (sortMode === "price-desc")
        cards.sort(function (a, b) {
          return (
            parseInt(b.getAttribute("data-price")) -
            parseInt(a.getAttribute("data-price"))
          );
        });
     
      cards.forEach(function (c) {
        container.appendChild(c);
      });
    }

    function saveCart() {
      try {
        localStorage.setItem("shop_cart_v1", JSON.stringify(cart));
      } catch (e) {}
    }
    function loadCart() {
      try {
        var raw = localStorage.getItem("shop_cart_v1");
        cart = raw ? JSON.parse(raw) : [];
      } catch (e) {
        cart = [];
      }
    }

    function addToCartFromButton(btn) {
      var card = btn.closest(".card");
      var id = card.getAttribute("data-id");
      var title = card.querySelector(".title").textContent;
      var price = parseInt(card.getAttribute("data-price")) || 0;
      var img =
        (card.querySelector(".thumb img") &&
          card.querySelector(".thumb img").getAttribute("src")) ||
        "";
      var found = cart.find(function (i) {
        return i.id === id;
      });
      if (found) found.qty += 1;
      else
        cart.push({ id: id, name: title, price: price, qty: 1, img: img });
      saveCart();
      renderCart();
    }

    function removeFromCart(id) {
      cart = cart.filter(function (i) {
        return i.id !== id;
      });
      saveCart();
      renderCart();
    }
    function changeQty(id, delta) {
      var it = cart.find(function (i) {
        return i.id === id;
      });
      if (!it) return;
      it.qty += delta;
      if (it.qty <= 0) removeFromCart(id);
      saveCart();
      renderCart();
    }
    function setQty(id, val) {
      var it = cart.find(function (i) {
        return i.id === id;
      });
      if (!it) return;
      it.qty = parseInt(val) || 1;
      if (it.qty <= 0) removeFromCart(id);
      saveCart();
      renderCart();
    }

    function renderCart() {
      var root = q("#cartItems");
      root.innerHTML = "";
      if (cart.length === 0) {
        q("#cartTotal").textContent = "جمع کل: 0";
        return;
      }
      var total = 0;
      cart.forEach(function (it) {
        total += it.price * it.qty;
        var row = document.createElement("div");
        row.className = "cart-row";
        row.innerHTML =
          '\n            <div class="cart-thumb"><img src="' +
          (it.img || "https://via.placeholder.com/160x120?text=No+Image") +
          '" alt="' +
          it.name +
          '" onerror="this.onerror=null;this.src=\'https://via.placeholder.com/160x120?text=No+Image\'" /></div>\n            <div class="cart-title">' +
          it.name +
          '</div>\n            <div style="text-align:left">' +
          formatPrice(it.price * it.qty) +
          '<div class="qty-controls">\n              <button class="dec" data-id="' +
          it.id +
          '">-</button>\n              <input type="number" value="' +
          it.qty +
          '" min="1" data-id="' +
          it.id +
          '" />\n              <button class="inc" data-id="' +
          it.id +
          '">+</button>\n              <button class="del" data-id="' +
          it.id +
          '" style="margin-left:8px;background:transparent;border:0;color:var(--danger);font-weight:900">حذف</button>\n            </div></div>\n          ';
        root.appendChild(row);
      });
      q("#cartTotal").textContent = "جمع کل: " + formatPrice(total);
     
      qAll(".dec").forEach(function (b) {
        b.addEventListener("click", function () {
          changeQty(b.getAttribute("data-id"), -1);
        });
      });
      qAll(".inc").forEach(function (b) {
        b.addEventListener("click", function () {
          changeQty(b.getAttribute("data-id"), +1);
        });
      });
      qAll(".del").forEach(function (b) {
        b.addEventListener("click", function () {
          removeFromCart(b.getAttribute("data-id"));
        });
      });
      qAll(".qty-controls input").forEach(function (inp) {
        inp.addEventListener("change", function () {
          setQty(inp.getAttribute("data-id"), inp.value);
        });
      });
    }


    function initUI() {
      buildCategoryFilters();
  
      qAll('input[name="priceRange"]').forEach(function (r) {
        r.addEventListener("change", function () {
          priceRange = this.value;
          applyFilters();
        });
      });
      q("#searchInput").addEventListener("input", function (e) {
        searchQuery = e.target.value.trim();
        applyFilters();
      });
      
      q("#sortSelect").addEventListener("change", function (e) {
        sortMode = e.target.value;
        applyFilters();
      });

      qAll(".btn-add").forEach(function (b) {
        b.addEventListener("click", function () {
          addToCartFromButton(b);
        });
      });

      q("#btnClear").addEventListener("click", function () {
        if (confirm("آیا می‌خواهید سبد را پاک کنید؟")) {
          cart = [];
          saveCart();
          renderCart();
        }
      });
      q("#btnCheckout").addEventListener("click", function () {
        var total = 0;
        cart.forEach(function (i) {
          total += i.price * i.qty;
        });
        if (total === 0) {
          alert("سبد خرید خالی است");
          return;
        }
        alert(
          "مبلغ پرداختی: " + formatPrice(total) + "\n(شبیه‌سازی پرداخت)"
        );
        cart = [];
        saveCart();
        renderCart();
      });
    }

    try {
      loadCart();
      initUI();
      applyFilters();
      renderCart();
    } catch (e) {
      console.error("init error", e);
    }
  })();