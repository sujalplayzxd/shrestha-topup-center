(() => {
  // ==========================================
  // SHRESTHA TOPUP CENTER
  // ==========================================

  // IMPORTANT:
  // Replace this with your WhatsApp number.
  // Use country code 977 and digits only.
  // Example format: 97798XXXXXXXX
  const WHATSAPP_NUMBER = "97798XXXXXXXX";

  const packages = [
    // FREE FIRE
    ...[
      ["25 Diamonds", 30],
      ["50 Diamonds", 55],
      ["115 Diamonds", 105],
      ["240 Diamonds", 210],
      ["480 Diamonds", 310],
      ["610 Diamonds", 510],
      ["850 Diamonds", 710],
      ["1240 Diamonds", 1020],
      ["1850 Diamonds", 1530],
      ["2530 Diamonds", 2020],
      ["5060 Diamonds", 4040],
      ["10120 Diamonds", 8070],
      ["Monthly Membership", 1070],
      ["Weekly Membership", 220]
    ].map(([name, price]) => ({
      game: "freefire", name, price
    })),

    // PUBG MOBILE
    ...[
      ["60 UC", 165],
      ["120 UC", 335],
      ["325 UC", 800],
      ["385 UC", 970],
      ["660 UC", 1550],
      ["985 UC", 2350],
      ["1320 UC", 3100],
      ["3850 UC", 7700],
      ["Prime 1 Month", 190],
      ["Prime Plus 1 Month", 1550]
    ].map(([name, price]) => ({
      game: "pubg", name, price
    })),

    // ROBLOX
    ...[
      ["40 Robux", 130],
      ["80 Robux", 220],
      ["500 Robux", 950],
      ["1000 Robux", 1750],
      ["2000 Robux", 3500],
      ["5250 Robux", 8600]
    ].map(([name, price]) => ({
      game: "roblox", name, price
    })),

    // UNIPIN
    {
      game: "unipin",
      name: "2000 Point Voucher",
      price: 2500
    }
  ];

  const gameNames = {
    freefire: "FREE FIRE BD",
    pubg: "PUBG MOBILE",
    roblox: "ROBLOX",
    unipin: "FF UNIPIN VOUCHER"
  };

  const paymentQRs = {
    eSewa: {
      image: "WhatsApp Image 2026-11-27 at 17.22.08.jpeg",
      title: "Pay with eSewa"
    },
    Khalti: {
      image: "WhatsApp Image 2026-11-27 at 17.22.09.jpeg",
      title: "Pay with Khalti"
    }
  };

  // ==========================================
  // GET SELECTED GAME
  // ==========================================

  const currentGame = new URLSearchParams(
    window.location.search
  ).get("game");

  if (!gameNames[currentGame]) {
    window.location.replace("index.html");
    return;
  }

  const isUniPin = currentGame === "unipin";

  const gamePackages = packages.filter(
    item => item.game === currentGame
  );

  // ==========================================
  // HTML ELEMENTS
  // ==========================================

  let selectedPackage = null;
  let selectedPayment = null;

  const supabaseClient = window.supabaseClient;

  const productsList = document.getElementById("productsList");
  const selectedPackageText = document.getElementById("selectedPackage");
  const qrPayment = document.getElementById("qrPayment");
  const qrTitle = document.getElementById("qrTitle");
  const qrImage = document.getElementById("qrImage");
  const qrAccount = document.getElementById("qrAccount");
  const message = document.getElementById("message");
  const receiptInput = document.getElementById("paymentReceipt");
  const orderForm = document.getElementById("orderForm");
  const uidInput = document.getElementById("uid");
  const nicknameInput = document.getElementById("nickname");
  const total = document.getElementById("total");
  const gameTitle = document.getElementById("gameTitle");

  const playerDetails = document.getElementById("playerDetails");
  const whatsappSection = document.getElementById("whatsappSection");
  const whatsappInput = document.getElementById("whatsappNumber");
  const paymentSection = document.getElementById("paymentSection");

  if (
    !productsList ||
    !selectedPackageText ||
    !orderForm ||
    !uidInput ||
    !receiptInput ||
    !message ||
    !total
  ) {
    console.error("Some required HTML elements are missing.");
    return;
  }

  // ==========================================
  // GAME TITLE AND CHECKOUT DISPLAY
  // ==========================================

  gameTitle.textContent = gameNames[currentGame];

  if (isUniPin) {
    playerDetails.hidden = true;
    paymentSection.hidden = true;
    whatsappSection.hidden = false;

    uidInput.required = false;
    receiptInput.required = false;

    orderForm.querySelector('button[type="submit"]').textContent =
      "ORDER THROUGH WHATSAPP";
  } else {
    playerDetails.hidden = false;
    paymentSection.hidden = false;
    whatsappSection.hidden = true;

    receiptInput.required = true;

    if (currentGame === "roblox") {
      uidInput.placeholder = "Enter Roblox username";
    } else {
      uidInput.placeholder = "Enter your Player UID";
    }

    uidInput.required = true;
  }

  // ==========================================
  // DISPLAY PRODUCTS
  // ==========================================

  productsList.innerHTML = "";

  gamePackages.forEach(item => {
    const card = document.createElement("div");
    card.className = "product-card";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = "Rs. " + item.price;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Select Package";

    button.addEventListener("click", () => {
      selectedPackage = item;

      selectedPackageText.textContent =
        item.name + " - Rs. " + item.price;

      total.textContent = "Total: Rs. " + item.price;

      document.querySelectorAll(".product-card")
        .forEach(el => el.classList.remove("selected"));

      card.classList.add("selected");

      message.textContent = "";
    });

    card.append(title, price, button);
    productsList.appendChild(card);
  });

  // ==========================================
  // PAYMENT METHOD - NON-UNIPIN ONLY
  // ==========================================

  document.querySelectorAll("[data-payment]")
    .forEach(button => {
      button.addEventListener("click", () => {
        selectedPayment = button.dataset.payment;

        const payment = paymentQRs[selectedPayment];

        if (!payment) return;

        qrTitle.textContent = payment.title;
        qrAccount.textContent = "Sujal Shrestha";

        qrImage.hidden = true;
        qrImage.src = payment.image;

        qrPayment.hidden = false;

        document.querySelectorAll("[data-payment]")
          .forEach(el => el.classList.remove("active"));

        button.classList.add("active");

        message.textContent = "";
      });
    });

  // ==========================================
  // QR IMAGE EVENTS
  // ==========================================

  qrImage.addEventListener("error", () => {
    qrImage.hidden = true;
    qrAccount.textContent =
      "QR image not found. Please check filename.";
  });

  qrImage.addEventListener("load", () => {
    qrImage.hidden = false;
    qrAccount.textContent = "Sujal Shrestha";
  });

  // ==========================================
  // SUBMIT ORDER
  // ==========================================

  orderForm.addEventListener("submit", async event => {
    event.preventDefault();

    try {
      if (!selectedPackage) {
        throw new Error("Please select a package.");
      }

      // ========================================
      // UNIPIN: WHATSAPP-ONLY ORDER
      // ========================================

      if (isUniPin) {
        const whatsapp = whatsappInput.value.trim();

        if (!/^9\d{9}$/.test(whatsapp)) {
          throw new Error(
            "Enter a valid 10-digit Nepal WhatsApp number."
          );
        }

        if (
          WHATSAPP_NUMBER === "97798XXXXXXXX" ||
          !/^977\d{10}$/.test(WHATSAPP_NUMBER)
        ) {
          throw new Error(
            "Store WhatsApp number is not configured yet. Please update it in script.js."
          );
        }

        const orderMessage = [
          "Hello Shrestha Topup Center!",
          "",
          "I want to order this UniPin voucher:",
          "Package: " + selectedPackage.name,
          "Price: Rs. " + selectedPackage.price,
          "My WhatsApp Number: +977" + whatsapp,
          "",
          "Please confirm my order."
        ].join("\n");

        const whatsappURL =
          "https://wa.me/" +
          WHATSAPP_NUMBER +
          "?text=" +
          encodeURIComponent(orderMessage);

        // Open WhatsApp. Customer must press Send there.
        window.open(whatsappURL, "_blank", "noopener,noreferrer");

        message.textContent =
          "WhatsApp opened. Please press Send in WhatsApp to place your order.";

        return;
      }

      // ========================================
      // OTHER GAMES: EXISTING RECEIPT CHECKOUT
      // ========================================

      if (!supabaseClient) {
        throw new Error("Database connection unavailable.");
      }

      const uid = uidInput.value.trim();
      const nickname = nicknameInput.value.trim();
      const receipt = receiptInput.files[0];

      if (currentGame === "roblox") {
        if (!/^[a-zA-Z0-9_]{3,20}$/.test(uid)) {
          throw new Error("Enter a valid Roblox username.");
        }
      } else {
        if (!/^\d{5,20}$/.test(uid)) {
          throw new Error("Enter a valid Player UID.");
        }
      }

      if (!selectedPayment) {
        throw new Error("Select eSewa or Khalti.");
      }

      if (!receipt) {
        throw new Error("Upload payment screenshot.");
      }

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
      ];

      if (!allowedTypes.includes(receipt.type)) {
        throw new Error("Upload JPG, PNG or WebP.");
      }

      if (receipt.size > 3 * 1024 * 1024) {
        throw new Error("Screenshot must be under 3 MB.");
      }

      if (!window.crypto || !crypto.randomUUID) {
        throw new Error("Secure upload requires HTTPS.");
      }

      message.textContent = "Uploading payment receipt...";

      const extension = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
      }[receipt.type];

      const receiptPath =
        "receipts/" + crypto.randomUUID() + "." + extension;

      // Upload receipt to Supabase Storage
      const { error: uploadError } = await supabaseClient
        .storage
        .from("payment-receipts")
        .upload(receiptPath, receipt, {
          contentType: receipt.type,
          upsert: false
        });

      if (uploadError) throw uploadError;

      message.textContent = "Saving your order...";

      // Save order in Supabase
      const { data, error: orderError } = await supabaseClient
        .from("orders")
        .insert({
          player_uid: uid,
          player_nickname: nickname || null,

          package_name:
            gameNames[currentGame] + " - " + selectedPackage.name,

          amount_npr: selectedPackage.price,

          payment_method: selectedPayment,
          payment_status: "pending",
          order_status: "pending",

          receipt_path: receiptPath
        })
        .select("id")
        .single();

      if (orderError) {
        // Remove uploaded receipt if order saving fails
        await supabaseClient
          .storage
          .from("payment-receipts")
          .remove([receiptPath]);

        throw orderError;
      }

      message.textContent =
        "Order submitted successfully! Order ID: " +
        data.id +
        ". Awaiting admin verification.";

      // Reset successful order
      orderForm.reset();

      selectedPackage = null;
      selectedPayment = null;

      selectedPackageText.textContent =
        "Please select a package.";

      total.textContent = "Total: Rs. 0";

      qrPayment.hidden = true;

      document.querySelectorAll(".product-card")
        .forEach(el => el.classList.remove("selected"));

      document.querySelectorAll("[data-payment]")
        .forEach(el => el.classList.remove("active"));

    } catch (error) {
      console.error(error);

      message.textContent =
        error.message || "Something went wrong.";
    }
  });

})();
