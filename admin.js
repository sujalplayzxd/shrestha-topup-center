
// SHRESTHA TOPUP CENTER ADMIN
// Authentication will be connected to Supabase next.


const supabaseClient = window.supabaseClient;

const ADMIN_ID = "7d24f865-2d26-4fad-b930-ea05edf05e5c";

const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const message = document.getElementById("message");
const ordersList = document.getElementById("ordersList");

async function checkAdmin() {
  const { data, error } = await supabaseClient.auth.getUser();

  if (error || !data.user) return;

  if (data.user.id !== ADMIN_ID) {
    message.textContent = "Access denied.";
    await supabaseClient.auth.signOut();
    return;
  }

  loginSection.hidden = true;
  dashboard.hidden = false;
  loadOrders();
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  message.textContent = "Logging in...";

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) {
    message.textContent = error.message;
    return;
  }

  if (data.user.id !== ADMIN_ID) {
    await supabaseClient.auth.signOut();
    message.textContent = "You are not authorized as admin.";
    return;
  }

  message.textContent = "";
  loginSection.hidden = true;
  dashboard.hidden = false;

  loadOrders();
});

async function loadOrders() {
  ordersList.textContent = "Loading orders...";

  const { data, error } = await supabaseClient
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    ordersList.textContent = error.message;
    return;
  }

  if (!data.length) {
    ordersList.textContent = "No orders yet.";
    return;
  }

  ordersList.innerHTML = "";

  data.forEach((order) => {
    const card = document.createElement("div");
    card.style.border = "1px solid #777";
    card.style.padding = "15px";
    card.style.margin = "12px 0";

    const details = document.createElement("p");
    details.textContent =
      `UID: ${order.player_uid} | ` +
      `Package: ${order.package_name} | ` +
      `Amount: NPR ${order.amount_npr} | ` +
      `Payment: ${order.payment_method}`;

    const payment = document.createElement("p");
    payment.textContent =
      `Payment status: ${order.payment_status}`;

    const status = document.createElement("p");
    status.textContent =
      `Order status: ${order.order_status}`;

    const select = document.createElement("select");

    ["pending", "processing", "completed", "cancelled"]
      .forEach((value) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        option.selected = order.order_status === value;
        select.appendChild(option);
      });

    const updateButton = document.createElement("button");
    updateButton.textContent = "Update order status";

    updateButton.addEventListener("click", async () => {
      const { error } = await supabaseClient
        .from("orders")
        .update({ order_status: select.value })
        .eq("id", order.id);

      if (error) {
        alert(error.message);
      } else {
        alert("Order status updated.");
        loadOrders();
      }
    });

    card.append(details, payment, status, select, updateButton);
    ordersList.appendChild(card);
  });
}

document.getElementById("logoutButton")
  .addEventListener("click", async () => {
    await supabaseClient.auth.signOut();
    dashboard.hidden = true;
    loginSection.hidden = false;
    message.textContent = "Logged out.";
  });

checkAdmin();
