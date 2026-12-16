
const packages = [
  { name: "25 Diamonds", price: 30},
  { name: "50 Diamonds", price:55 },
  { name: "115 Diamonds", price: 105 },
  { name: "240 Diamonds", price: 210 },
  { name: "480 Diamonds", price: 310 },
  { name: "610 Diamonds", price: 510 },
  { name: "850 Diamonds", price: 710 },
  { name: "1240 Diamonds", price: 1020 },
  { name: "1850 Diamonds", price: 1530 },
  { name: "2530 Diamonds", price: 2020 },
  { name: "5060 Diamonds", price: 4040 },
  { name: "10120 Diamonds", price: 8070 },
  { name: "Monthly Membership", price: 1070 },
  { name: "Weekly Membership", price: 220 },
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

// Display diamond packages
packages.forEach((item) => {
  const card = document.createElement("div");
  card.className = "product-card";

  const heading = document.createElement("h3");
  heading.textContent = item.name;

  const price = document.createElement("p");
  price.textContent = "Rs. " + item.price;

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Select Package";

  button.addEventListener("click", () => {
    selectedPackage = item;

    selectedPackageText.textContent =
      item.name + " - Rs. " + item.price;

    message.textContent = "";
  });

  card.append(heading, price, button);
  productsList.appendChild(card);
});

// Select payment method
document.querySelectorAll("[data-payment]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedPayment = button.dataset.payment;

    const payment = paymentQRs[selectedPayment];
    if (!payment) return;

    qrTitle.textContent = payment.title;
    qrImage.hidden = false;
    qrAccount.textContent = "Sujal Shrestha";
    qrImage.src = payment.image;
    qrPayment.hidden = false;

    message.textContent = "";
  });
});

// Handle QR images
qrImage.addEventListener("error", () => {
  qrImage.hidden = true;
  qrAccount.textContent = "QR image not found. Check the filename.";
});

qrImage.addEventListener("load", () => {
  qrImage.hidden = false;
});

// Upload receipt and save order
orderForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    if (!supabaseClient) {
      throw new Error("Database connection is unavailable.");
    }

    const uid = document.getElementById("uid").value.trim();
    const nickname = document.getElementById("nickname").value.trim();
    const receipt = receiptInput.files[0];

    if (!selectedPackage) {
      throw new Error("Please select a diamond package.");
    }

    if (!/^\d{5,20}$/.test(uid)) {
      throw new Error("Please enter a valid-looking Player UID.");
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
      throw new Error("Please upload a JPG, PNG or WebP image.");
    }

    if (receipt.size > 3 * 1024 * 1024) {
      throw new Error("Screenshot must be smaller than 3 MB.");
    }

    if (!window.crypto || !crypto.randomUUID) {
      throw new Error("Secure upload is unavailable. Please use HTTPS.");
    }

    message.textContent = "Uploading receipt and saving order...";

    const extension = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    }[receipt.type];

    const receiptPath =
      "receipts/" + crypto.randomUUID() + "." + extension;

    // Upload screenshot to private Supabase storage
    const { error: uploadError } = await supabaseClient
      .storage
      .from("payment-receipts")
      .upload(receiptPath, receipt, {
        contentType: receipt.type,
        upsert: false
      });

    if (uploadError) {
      throw uploadError;
    }

    // Save order in database
    const { data, error: orderError } = await supabaseClient
      .from("orders")
      .insert({
        player_uid: uid,
        player_nickname: nickname || null,
        package_name: selectedPackage.name,
        amount_npr: selectedPackage.price,
        payment_method: selectedPayment,
        payment_status: "pending",
        order_status: "pending",
        receipt_path: receiptPath
      })
      .select("id")
      .single();

    if (orderError) {
      // Remove uploaded file if order saving fails
      await supabaseClient
        .storage
        .from("payment-receipts")
        .remove([receiptPath]);

      throw orderError;
    }

    message.textContent =
      "Order submitted successfully! Order ID: " +
      data.id +
      ". Payment is awaiting admin verification.";

    orderForm.reset();

    selectedPackage = null;
    selectedPayment = null;

    selectedPackageText.textContent =
      "Please select a package first.";

    qrPayment.hidden = true;

    document.querySelectorAll("[data-payment]").forEach((button) => {
      button.classList.remove("active");
    });

  } catch (error) {
    console.error(error);
    message.textContent =
      error.message || "Something went wrong. Please try again.";
  }
});
