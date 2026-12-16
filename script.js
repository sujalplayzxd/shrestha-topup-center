
const packages = [
  // FREE FIRE DIAMONDS
  { game: "Free Fire", name: "25 Diamonds", price: 30 },
  { game: "Free Fire", name: "50 Diamonds", price: 55 },
  { game: "Free Fire", name: "115 Diamonds", price: 105 },
  { game: "Free Fire", name: "240 Diamonds", price: 210 },
  { game: "Free Fire", name: "480 Diamonds", price: 310 },
  { game: "Free Fire", name: "610 Diamonds", price: 510 },
  { game: "Free Fire", name: "850 Diamonds", price: 710 },
  { game: "Free Fire", name: "1240 Diamonds", price: 1020 },
  { game: "Free Fire", name: "1850 Diamonds", price: 1530 },
  { game: "Free Fire", name: "2530 Diamonds", price: 2020 },
  { game: "Free Fire", name: "5060 Diamonds", price: 4040 },
  { game: "Free Fire", name: "10120 Diamonds", price: 8070 },
  { game: "Free Fire", name: "Monthly Membership", price: 1070 },
  { game: "Free Fire", name: "Weekly Membership", price: 220 },

  // PUBG MOBILE UC
  { game: "PUBG Mobile", name: "60 UC", price: 165 },
  { game: "PUBG Mobile", name: "120 UC", price: 335 },
  { game: "PUBG Mobile", name: "325 UC", price: 800 },
  { game: "PUBG Mobile", name: "385 UC", price: 970 },
  { game: "PUBG Mobile", name: "660 UC", price: 1550 },
  { game: "PUBG Mobile", name: "985 UC", price: 2350 },
  { game: "PUBG Mobile", name: "1320 UC", price: 3100 },
  { game: "PUBG Mobile", name: "3850 UC", price: 7700 },
  { game: "PUBG Mobile", name: "Prime 1 Month", price: 190 },
  { game: "PUBG Mobile", name: "Prime Plus 1 Month", price: 1550 },

  // ROBLOX ROBUX
  { game: "Roblox", name: "40 Robux", price: 130 },
  { game: "Roblox", name: "80 Robux", price: 220 },
  { game: "Roblox", name: "500 Robux", price: 950 },
  { game: "Roblox", name: "1000 Robux", price: 1750 },
  { game: "Roblox", name: "2000 Robux", price: 3500 },
  { game: "Roblox", name: "5250 Robux", price: 8600 },

  // FF UNIPIN
  { game: "FF UniPin", name: "2000 Point Voucher", price: 2500 }
];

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

// Display all products grouped by game
const games = [...new Set(packages.map(item => item.game))];

games.forEach(game => {
  const section = document.createElement("section");
  section.className = "game-section";

  const heading = document.createElement("h2");
  heading.textContent = game;
  section.appendChild(heading);

  const grid = document.createElement("div");
  grid.className = "products-grid";

  packages
    .filter(item => item.game === game)
    .forEach(item => {
      const card = document.createElement("div");
      card.className = "product-card";

      const title = document.createElement("h3");
      title.textContent = item.name;

      const price = document.createElement("p");
      price.textContent = "Rs. " + item.price;

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Select Package";

      button.addEventListener("click", () => {
        selectedPackage = item;

        selectedPackageText.textContent =
          item.game + " - " + item.name +
          " - Rs. " + item.price;

        // Change account input based on game
        if (uidInput) {
          if (item.game === "Roblox") {
            uidInput.placeholder = "Enter Roblox username";
          } else if (item.game === "FF UniPin") {
            uidInput.placeholder = "Not required for voucher";
          } else {
            uidInput.placeholder = "Enter your Player UID";
          }
        }

        message.textContent = "";

        document.querySelectorAll(".product-card")
          .forEach(card => card.classList.remove("selected"));

        card.classList.add("selected");
      });

      card.append(title, price, button);
      grid.appendChild(card);
    });

  section.appendChild(grid);
  productsList.appendChild(section);
});

// Select payment method
document.querySelectorAll("[data-payment]").forEach(button => {
  button.addEventListener("click", () => {
    selectedPayment = button.dataset.payment;

    const payment = paymentQRs[selectedPayment];
    if (!payment) return;

    qrTitle.textContent = payment.title;
    qrImage.hidden = false;
    qrAccount.textContent = "Sujal Shrestha";
    qrImage.src = payment.image;
    qrPayment.hidden = false;

    document.querySelectorAll("[data-payment]")
      .forEach(btn => btn.classList.remove("active"));

    button.classList.add("active");
    message.textContent = "";
  });
});

// QR image error handling
qrImage.addEventListener("error", () => {
  qrImage.hidden = true;
  qrAccount.textContent =
    "QR image not found. Check the filename.";
});

qrImage.addEventListener("load", () => {
  qrImage.hidden = false;
});

// Submit order
orderForm.addEventListener("submit", async event => {
  event.preventDefault();

  try {
    if (!supabaseClient) {
      throw new Error("Database connection is unavailable.");
    }

    if (!selectedPackage) {
      throw new Error("Please select a package.");
    }

    const isRoblox = selectedPackage.game === "Roblox";
    const isUniPin = selectedPackage.game === "FF UniPin";

    const uid = uidInput.value.trim();
    const nickname =
      document.getElementById("nickname").value.trim();

    const receipt = receiptInput.files[0];

    // Account validation
    if (isRoblox) {
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(uid)) {
        throw new Error("Enter a valid Roblox username.");
      }
    } else if (isUniPin) {
      // UniPin voucher does not require a player UID.
    } else {
      if (!/^\d{5,20}$/.test(uid)) {
        throw new Error("Enter a valid Player UID.");
      }
    }

    if (!selectedPayment) {
      throw new Error("Please select eSewa or Khalti.");
    }

    if (!receipt) {
      throw new Error("Please upload your payment screenshot.");
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(receipt.type)) {
      throw new Error("Upload a JPG, PNG or WebP image.");
    }

    if (receipt.size > 3 * 1024 * 1024) {
      throw new Error("Screenshot must be smaller than 3 MB.");
    }

    if (!window.crypto || !crypto.randomUUID) {
      throw new Error("Secure upload requires HTTPS.");
    }

    message.textContent =
      "Uploading receipt and saving order...";

    const extension = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    }[receipt.type];

    const receiptPath =
      "receipts/" + crypto.randomUUID() + "." + extension;

    // Upload receipt
    const { error: uploadError } = await supabaseClient
      .storage
      .from("payment-receipts")
      .upload(receiptPath, receipt, {
        contentType: receipt.type,
        upsert: false
      });

    if (uploadError) throw uploadError;

    // Save order
    const { data, error: orderError } = await supabaseClient
      .from("orders")
      .insert({
        player_uid: isUniPin ? "N/A" : uid,
        player_nickname: nickname || null,
        package_name:
          selectedPackage.game + " - " + selectedPackage.name,
        amount_npr: selectedPackage.price,
        payment_method: selectedPayment,
        payment_status: "pending",
        order_status: "pending",
        receipt_path: receiptPath
      })
      .select("id")
      .single();

    if (orderError) {
      await supabaseClient
        .storage
        .from("payment-receipts")
        .remove([receiptPath]);

      throw orderError;
    }

    message.textContent =
      "Order submitted successfully! Order ID: " +
      data.id +
      ". Awaiting payment verification.";

    orderForm.reset();

    selectedPackage = null;
    selectedPayment = null;

    selectedPackageText.textContent =
      "Please select a package first.";

    qrPayment.hidden = true;

    document.querySelectorAll("[data-payment]")
      .forEach(button => button.classList.remove("active"));

    document.querySelectorAll(".product-card")
      .forEach(card => card.classList.remove("selected"));

  } catch (error) {
    console.error(error);
    message.textContent =
      error.message || "Something went wrong.";
  }
});
