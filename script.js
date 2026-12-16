
(() => {
  // ==========================================
  // SHRESTHA TOPUP CENTER - PRODUCT SYSTEM
  // ==========================================

  const packages = [
    // FREE FIRE
    ...[
      ["25 Diamonds",30],
      ["50 Diamonds",55],
      ["115 Diamonds",105],
      ["240 Diamonds",210],
      ["480 Diamonds",310],
      ["610 Diamonds",510],
      ["850 Diamonds",710],
      ["1240 Diamonds",1020],
      ["1850 Diamonds",1530],
      ["2530 Diamonds",2020],
      ["5060 Diamonds",4040],
      ["10120 Diamonds",8070],
      ["Monthly Membership",1070],
      ["Weekly Membership",220]
    ].map(([name,price]) => ({game:"freefire",name,price})),

    // PUBG MOBILE
    ...[
      ["60 UC",165],
      ["120 UC",335],
      ["325 UC",800],
      ["385 UC",970],
      ["660 UC",1550],
      ["985 UC",2350],
      ["1320 UC",3100],
      ["3850 UC",7700],
      ["Prime 1 Month",190],
      ["Prime Plus 1 Month",1550]
    ].map(([name,price]) => ({game:"pubg",name,price})),

    // ROBLOX
    ...[
      ["40 Robux",130],
      ["80 Robux",220],
      ["500 Robux",950],
      ["1000 Robux",1750],
      ["2000 Robux",3500],
      ["5250 Robux",8600]
    ].map(([name,price]) => ({game:"roblox",name,price})),

    // UNIPIN
    {
      game:"unipin",
      name:"2000 Point Voucher",
      price:2500
    }
  ];

  const gameNames = {
    freefire:"FREE FIRE BD",
    pubg:"PUBG MOBILE",
    roblox:"ROBLOX",
    unipin:"FF UNIPIN VOUCHER"
  };

  const paymentQRs = {
    eSewa: {
      image:"WhatsApp Image 2026-11-27 at 17.22.08.jpeg",
      title:"Pay with eSewa"
    },
    Khalti: {
      image:"WhatsApp Image 2026-11-27 at 17.22.09.jpeg",
      title:"Pay with Khalti"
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

  const gamePackages = packages.filter(
    item => item.game === currentGame
  );

  // ==========================================
  // VARIABLES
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
  const total = document.getElementById("total");
  const gameTitle = document.getElementById("gameTitle");
  const nicknameInput = document.getElementById("nickname");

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
  // GAME TITLE
  // ==========================================

  gameTitle.textContent = gameNames[currentGame];

  // ==========================================
  // ACCOUNT INPUT SETTINGS
  // ==========================================

  if (currentGame === "roblox") {
    uidInput.placeholder = "Enter Roblox username";
    uidInput.required = true;
  } else if (currentGame === "unipin") {
    uidInput.placeholder = "Not required for voucher";
    uidInput.required = false;
  } else {
    uidInput.placeholder = "Enter your Player UID";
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
  // PAYMENT METHOD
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
  // QR IMAGE ERROR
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

    let receiptPath = null;

    try {
      if (!supabaseClient) {
        throw new Error("Database connection unavailable.");
      }

      if (!selectedPackage) {
        throw new Error("Please select a package.");
      }

      const isRoblox = currentGame === "roblox";
      const isUniPin = currentGame === "unipin";

      const uid = uidInput.value.trim();

      const nickname = nicknameInput
        ? nicknameInput.value.trim()
        : "";

      const receipt = receiptInput.files[0];

      // Validate account
      if (isRoblox) {
        if (!/^[a-zA-Z0-9_]{3,20}$/.test(uid)) {
          throw new Error("Enter a valid Roblox username.");
        }
      } else if (!isUniPin) {
        if (!/^\d{5,20}$/.test(uid)) {
          throw new Error("Enter a valid Player UID.");
        }
      }

      // Validate payment
      if (!selectedPayment) {
        throw new Error("Select eSewa or Khalti.");
      }

      // Validate receipt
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
        "image/jpeg":"jpg",
        "image/png":"png",
        "image/webp":"webp"
      }[receipt.type];

      receiptPath =
        "receipts/" + crypto.randomUUID() + "." + extension;

      // Upload receipt to Supabase
      const { error: uploadError } = await supabaseClient
        .storage
        .from("payment-receipts")
        .upload(receiptPath, receipt, {
          contentType:receipt.type,
          upsert:false
        });

      if (uploadError) throw uploadError;

      message.textContent = "Saving your order...";

      // Insert order
      const { data, error: orderError } = await supabaseClient
        .from("orders")
        .insert({
          player_uid: isUniPin ? "N/A" : uid,
          player_nickname: nickname || null,

          package_name:
            gameNames[currentGame] + " - " + selectedPackage.name,

          amount_npr: selectedPackage.price,

          payment_method: selectedPayment,
          payment_status:"pending",
          order_status:"pending",

          receipt_path:receiptPath
        })
        .select("id")
        .single();

      if (orderError) throw orderError;

      // SUCCESS
      message.textContent =
        "Order submitted successfully! Order ID: " +
        data.id +
        ". Awaiting admin verification.";

      // Reset form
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

      // Clean up receipt if order creation failed
      if (receiptPath && supabaseClient) {
        await supabaseClient
          .storage
          .from("payment-receipts")
          .remove([receiptPath]);
      }

      message.textContent =
        error.message || "Something went wrong.";
    }
  });

})();
