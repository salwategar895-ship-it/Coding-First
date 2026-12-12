import { getSupabaseClient, getSupabaseConfig, verifyAdminAccess } from '../../assets/js/supabase-client.js';

const form = document.getElementById('adminLoginForm');
const emailInput = document.getElementById('loginEmail');
const passwordInput = document.getElementById('loginPassword');
const submitBtn = document.getElementById('loginSubmitBtn');
const alertBox = document.getElementById('loginAlert');

function showAlert(message, type = 'error') {
  alertBox.textContent = message;
  alertBox.className = `cms-alert cms-alert-${type}`;
  alertBox.classList.remove('hidden');
}

function hideAlert() {
  alertBox.classList.add('hidden');
}

async function initLogin() {
  const { configured } = await getSupabaseConfig();
  if (!configured) {
    showAlert(
      'Konfigurasi Supabase belum diisi. Buat file .env berdasarkan .env.example (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY), lalu jalankan server.',
      'warning'
    );
    submitBtn.disabled = true;
    return;
  }

  const supabase = await getSupabaseClient();
  const check = await verifyAdminAccess(supabase);
  if (check.authorized) {
    window.location.replace('/admin/');
    return;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showAlert('Email dan kata sandi wajib diisi.', 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Memverifikasi...';

  try {
    const supabase = await getSupabaseClient();
    if (!supabase) {
      throw new Error('Supabase belum dikonfigurasi.');
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (signInError) {
      throw new Error('Email atau kata sandi salah, atau akun belum terverifikasi.');
    }

    const access = await verifyAdminAccess(supabase);
    if (!access.authorized) {
      await supabase.auth.signOut();
      throw new Error('Akun ini tidak memiliki izin administrator di tabel admin_users.');
    }

    window.location.replace('/admin/');
  } catch (err) {
    showAlert(err.message || 'Gagal masuk. Silakan coba lagi.', 'error');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Masuk ke Dashboard';
  }
});

initLogin();
