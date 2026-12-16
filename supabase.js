const SUPABASE_URL = "https://nlhqgnivppwoufrxfnao.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_038xGUz94GNq3wZ0ERf5WA_-e1sRoLN";

const { createClient } = supabase;

window.supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
