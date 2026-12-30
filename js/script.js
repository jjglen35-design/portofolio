const filterButtons = document.querySelectorAll('.filter-buttons .filter-btn');
const cards = document.querySelectorAll('.card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    const category = button.getAttribute('data-filter');

    cards.forEach(card => {
      const cardCategory = card.getAttribute('data-category');
      card.classList.toggle('hide', category !== 'all' && cardCategory !== category);
    });
  });
});

const copyEmailBtn = document.getElementById('copy-email');
if (copyEmailBtn) {
  copyEmailBtn.addEventListener('click', async () => {
    const email = copyEmailBtn.getAttribute('data-email');
    const originalText = copyEmailBtn.textContent;

    try {
      await navigator.clipboard.writeText(email);
    } catch (error) {
      const textArea = document.createElement('textarea');
      textArea.value = email;
      textArea.setAttribute('readonly', '');
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }

    copyEmailBtn.textContent = 'Email tersalin!';
    setTimeout(() => {
      copyEmailBtn.textContent = originalText;
    }, 2000);
  });
}

const tabButtons = document.querySelectorAll('.tab-btn');
const workSection = document.getElementById('tab-work');
const projectSection = document.getElementById('tab-project');

if (workSection && projectSection) {
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('data-tab');

      tabButtons.forEach(tab => {
        const active = tab === button;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
      });

      workSection.classList.toggle('hidden', selected !== 'work');
      projectSection.classList.toggle('hidden', selected !== 'project');
    });
  });
}
const supabaseConfig = window.SUPABASE_CONFIG;
const SUPABASE_URL = supabaseConfig?.url || '';
const SUPABASE_ANON_KEY = supabaseConfig?.anonKey || '';
const COMMENTS_TABLE = supabaseConfig?.commentsTable || 'comments';
const starButtons = document.querySelectorAll('.star-btn');
const ratingText = document.getElementById('rating-text');
const commentForm = document.getElementById('comment-form');
const nameInput = document.getElementById('comment-name');
const messageInput = document.getElementById('comment-message');
const statusMessage = document.getElementById('status-msg');
const commentList = document.getElementById('comment-list');
const commentCount = document.getElementById('comment-count');
let selectedRating = 5;
let supabaseClientPromise;
function renderStars(rating) {
  starButtons.forEach(button => {
    button.classList.toggle('active', Number(button.dataset.value) <= rating);
  });
  if (ratingText) {
    ratingText.textContent = `${rating} / 5`;
  }
}
async function getSupabaseClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || SUPABASE_ANON_KEY === 'ISI_ANON_PUBLIC_KEY_SUPABASE') {
    throw new Error('Konfigurasi Supabase belum diisi di js/supabase-config.js.');
  }
  if (!supabaseClientPromise) {
    supabaseClientPromise = (async () => {
      if (window.supabase?.createClient) {
        return window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      }
      const module = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
      if (!module.createClient) {
        throw new Error('Supabase SDK tidak menyediakan createClient.');
      }
      return module.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    })();
    supabaseClientPromise.catch(() => {
      supabaseClientPromise = undefined;
    });
  }
  return supabaseClientPromise;
}
function normalizeRating(rating) {
  const value = Number(rating);
  return Number.isInteger(value) && value >= 1 && value <= 5 ? value : 5;
}
function renderComments(comments) {
  commentCount.textContent = `${comments.length} komentar`;
  commentList.replaceChildren();
  if (comments.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Belum ada komentar.';
    commentList.appendChild(empty);
    return;
  }
  comments.forEach(comment => {
    const item = document.createElement('article');
    item.className = 'comment-item';
    const top = document.createElement('div');
    top.className = 'comment-top';
    const author = document.createElement('strong');
    author.textContent = comment.author_name;
    const stars = document.createElement('span');
    stars.className = 'comment-stars';
    stars.textContent = '★'.repeat(normalizeRating(comment.rating));
    const text = document.createElement('p');
    text.textContent = comment.body;
    top.append(author, stars);
    item.append(top, text);
    commentList.appendChild(item);
  });
}
async function loadComments() {
  commentCount.textContent = 'Memuat komentar...';
  try {
    const supabase = await getSupabaseClient();
    const { data, error } = await supabase
      .from(COMMENTS_TABLE)
      .select('id, author_name, rating, body, created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) {
      throw error;
    }
    renderComments(data || []);
  } catch (error) {
    commentCount.textContent = 'Komentar tidak tersedia';
    commentList.replaceChildren();
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = error.message || 'Komentar gagal dimuat.';
    commentList.appendChild(empty);
  }
}
starButtons.forEach(button => {
  button.addEventListener('click', () => {
    selectedRating = Number(button.dataset.value);
    renderStars(selectedRating);
  });
});
commentForm.addEventListener('submit', async event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const message = messageInput.value.trim();
  if (!name || !message) {
    statusMessage.textContent = 'Nama dan komentar wajib diisi.';
    return;
  }
  const submitButton = commentForm.querySelector('[type="submit"]');
  submitButton.disabled = true;
  statusMessage.textContent = 'Mengirim komentar...';
  try {
    const supabase = await getSupabaseClient();
    const { error } = await supabase
      .from(COMMENTS_TABLE)
      .insert({
        author_name: name,
        rating: selectedRating,
        body: message
      });

    if (error) {
      throw error;
    }
    commentForm.reset();
    selectedRating = 5;
    renderStars(selectedRating);
    statusMessage.textContent = 'Komentar berhasil dikirim.';
    await loadComments();
  } catch (error) {
    statusMessage.textContent = error.message || 'Komentar gagal dikirim.';
  } finally {
    submitButton.disabled = false;
  }
});
renderStars(selectedRating);
loadComments();