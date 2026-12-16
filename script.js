
const packages = [
  // FREE FIRE
  ...[
    ["25 Diamonds",30],["50 Diamonds",55],
    ["115 Diamonds",105],["240 Diamonds",210],
    ["480 Diamonds",310],["610 Diamonds",510],
    ["850 Diamonds",710],["1240 Diamonds",1020],
    ["1850 Diamonds",1530],["2530 Diamonds",2020],
    ["5060 Diamonds",4040],["10120 Diamonds",8070],
    ["Monthly Membership",1070],["Weekly Membership",220]
  ].map(([name,price]) => ({game:"freefire",name,price})),

  // PUBG MOBILE
  ...[
    ["60 UC",165],["120 UC",335],["325 UC",800],
    ["385 UC",970],["660 UC",1550],["985 UC",2350],
    ["1320 UC",3100],["3850 UC",7700],
    ["Prime 1 Month",190],["Prime Plus 1 Month",1550]
  ].map(([name,price]) => ({game:"pubg",name,price})),

  // ROBLOX
  ...[
    ["40 Robux",130],["80 Robux",220],
    ["500 Robux",950],["1000 Robux",1750],
    ["2000 Robux",3500],["5250 Robux",8600]
  ].map(([name,price]) => ({game:"roblox",name,price})),

  // UNIPIN
  {game:"unipin",name:"2000 Point Voucher",price:2500}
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

// Get selected game from URL
const currentGame = new URLSearchParams(location.search).get("game");

if (!gameNames[currentGame]) {
  location.replace("index.html");
}

const gamePackages = packages.filter(
  item => item.game === currentGame
);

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

// Display game name
document.getElementById("gameTitle").textContent =
  gameNames[currentGame];

// Account field settings
if (currentGame === "roblox") {
  uidInput.placeholder = "Enter Roblox username";
} else if (currentGame === "unipin") {
  uidInput.placeholder = "Not required for voucher";
  uidInput.required = false;
} else {
  uidInput.placeholder = "Enter your Player UID";
}

// Display ONLY selected game's products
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

// Select payment method
document.querySelectorAll("[data-payment]").forEach(button => {
  button.addEventListener("click", () => {
    selectedPayment = button.dataset.payment;

    const payment = paymentQRs[selectedPayment];
    if (!payment) return;

    qrTitle.textContent = payment.title;
    qrAccount.textContent = "Sujal Shrestha";
    qrImage.src = payment.image;
    qrImage.hidden = false;
    qrPayment.hidden = false;

    document.querySelectorAll("[data-payment]")
      .forEach(el => el.classList.remove("active"));

    button.classList.add("active");
    message.textContent = "";
  });
});

// QR image error
qrImage.addEventListener("error", () => {
  qrImage.hidden = true;
  qrAccount.textContent = "QR image not found. Check filename.";
});

// Submit order
orderForm.addEventListener("submit", async event => {
  event.preventDefault();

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
    const nickname =
      document.getElementById("nickname").value.trim();

    const receipt = receiptInput.files[0];

    if (isRoblox) {
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(uid)) {
        throw new Error("Enter a valid Roblox username.");
      }
    } else if (!isUniPin) {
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

    if (!["image/jpeg","image/png","image/webp"].includes(receipt.type)) {
      throw new Error("Upload JPG, PNG or WebP.");
    }

    if (receipt.size > 3 * 1024 * 1024) {
      throw new Error("Screenshot must be under 3 MB.");
    }

    if (!crypto.randomUUID) {
      throw new Error("Secure upload requires HTTPS.");
    }

    message.textContent = "Uploading receipt...";

    const extension = {
      "image/jpeg":"jpg",
      "image/png":"png",
      "image/webp":"webp"
    }[receipt.type];

    const receiptPath =
      "receipts/" + crypto.randomUUID() + "." + extension;

    const { error: uploadError } = await supabaseClient
      .storage
      .from("payment-receipts")
      .upload(receiptPath, receipt, {
        contentType:receipt.type,
        upsert:false
      });

    if (uploadError) throw uploadError;

    message.textContent = "Saving order...";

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

    if (orderError) {
      await supabaseClient.storage
        .from("payment-receipts")
        .remove([receiptPath]);

      throw orderError;
    }

    message.textContent =
      "Order successful! Order ID: " + data.id +
      ". Awaiting admin verification.";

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
    message.textContent = error.message || "Something went wrong.";
  }
});
