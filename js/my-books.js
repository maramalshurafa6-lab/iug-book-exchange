import { supabase } from "./supabase-client.js";

const authView = document.getElementById("authView");
const dashboardView = document.getElementById("dashboardView");
const logoutButton = document.getElementById("logoutButton");

const tabLogin = document.getElementById("tabLogin");
const tabSignup = document.getElementById("tabSignup");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const loginMessage = document.getElementById("loginMessage");
const loginMessageText = document.getElementById("loginMessageText");
const switchToSignupBtn = document.getElementById("switchToSignupBtn");
const signupMessage = document.getElementById("signupMessage");

const bookForm = document.getElementById("bookForm");
const formMessage = document.getElementById("formMessage");

let currentUser = null;
let currentProfile = null;
let pendingSignupEmail = "";

function setAuthMode(mode) {
  const isLogin = mode === "login";

  loginForm.classList.toggle("hidden", !isLogin);
  signupForm.classList.toggle("hidden", isLogin);

  tabLogin.className = isLogin
    ? "py-2 rounded-lg text-sm font-semibold bg-[#31081f] text-white cursor-pointer hover:bg-[#491030] transition-colors duration-200"
    : "py-2 rounded-lg text-sm font-semibold text-[#595959] hover:text-[#31081f] hover:bg-white cursor-pointer transition-colors duration-200";

  tabSignup.className = !isLogin
    ? "py-2 rounded-lg text-sm font-semibold bg-[#31081f] text-white cursor-pointer hover:bg-[#491030] transition-colors duration-200"
    : "py-2 rounded-lg text-sm font-semibold text-[#595959] hover:text-[#31081f] hover:bg-white cursor-pointer transition-colors duration-200";

  authTitle.textContent = isLogin ? "Sign In" : "Sign Up";
  authSubtitle.textContent = isLogin
    ? "سجّل دخولك لإدارة كتبك وإضافة كتاب جديد."
    : "أنشئ حساباً لتتمكن من عرض كتبك على المنصة.";

  hideMessage(loginMessage);
  hideMessage(signupMessage);
  switchToSignupBtn.classList.add("hidden");

  if (!isLogin && pendingSignupEmail) {
    signupForm.email.value = pendingSignupEmail;
    pendingSignupEmail = "";
  }
}

function showMessage(el, text) {
  el.textContent = text;
  el.classList.remove("hidden");
}

function hideMessage(el) {
  el.classList.add("hidden");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function loadProfile(user) {
  if (!user) {
    currentProfile = null;
    return;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, email, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Profile fetch error:", error);
  }

  currentProfile = data ?? {
    id: user.id,
    first_name: user.user_metadata?.first_name ?? "",
    last_name: user.user_metadata?.last_name ?? "",
    email: user.email ?? "",
    role: "user",
  };
}

async function showPage() {
  const loggedIn = currentUser !== null;
  authView.classList.toggle("hidden", loggedIn);
  dashboardView.classList.toggle("hidden", !loggedIn);
  logoutButton.classList.toggle("hidden", !loggedIn);

  if (loggedIn) {
    const fullName =
      `${currentProfile?.first_name ?? ""} ${currentProfile?.last_name ?? ""}`.trim() ||
      currentUser.email;
    document.getElementById("userGreeting").textContent =
      `أهلاً ${fullName} — ${currentUser.email}`;
    await showMyBooks();
  }
}

async function showMyBooks() {
  const myBookList = document.getElementById("myBookList");
  const soldBookList = document.getElementById("soldBookList");
  const emptyMessage = document.getElementById("myBooksEmptyMessage");
  const soldSection = document.getElementById("soldBooksSection");

  const { data: allMyBooks, error } = await supabase
    .from("books")
    .select("*")
    .eq("owner_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading my books:", error);
    myBookList.innerHTML = "";
    emptyMessage.textContent = "تعذر تحميل كتبك.";
    emptyMessage.classList.remove("hidden");
    return;
  }

  emptyMessage.textContent = "لم تضف أي كتب بعد.";

  const activeBooks = allMyBooks.filter((book) => !book.sold);
  const soldBooks = allMyBooks.filter((book) => book.sold);

  myBookList.innerHTML = activeBooks
    .map((book) => {
      let status = "بانتظار الموافقة";
      if (book.status === "approved") status = "منشور";
      if (book.status === "rejected") status = "مرفوض";

      const soldBtn =
        book.status === "approved"
          ? `<button type="button" class="border border-[#808f85] text-[#31081f] px-4 py-2 rounded-lg cursor-pointer hover:bg-[#31081f] hover:text-white hover:border-[#31081f] transition-colors duration-200" onclick="setBookSold('${book.id}', true)">تحديد كمباع</button>`
          : "";

      return bookCard(
        book,
        `
        <p class="font-bold">${status}</p>
        <div class="flex flex-wrap gap-2 pt-2">
          ${soldBtn}
          <button type="button" class="bg-[#6b0f1a] text-white px-4 py-2 rounded-lg font-medium cursor-pointer hover:bg-[#4e0a12] transition-colors duration-200" onclick="deleteBook('${book.id}')">حذف</button>
        </div>`,
      );
    })
    .join("");

  emptyMessage.classList.toggle("hidden", activeBooks.length > 0);
  soldSection.classList.toggle("hidden", soldBooks.length === 0);

  soldBookList.innerHTML = soldBooks
    .map((book) =>
      bookCard(
        book,
        `
        <p class="font-bold text-[#6b0f1a]">تم البيع</p>
        <div class="flex flex-wrap gap-2 pt-2">
          <button type="button" class="border border-[#31081f] text-[#31081f] px-4 py-2 rounded-lg cursor-pointer hover:bg-[#31081f] hover:text-white transition-colors duration-200" onclick="setBookSold('${book.id}', false)">إعادة كمتاح</button>
          <button type="button" class="text-[#6b0f1a] border border-[#6b0f1a]/30 px-3 py-2 rounded-lg cursor-pointer hover:bg-[#6b0f1a] hover:text-white hover:border-[#6b0f1a] transition-colors duration-200" onclick="deleteBook('${book.id}')">حذف</button>
        </div>`,
      ),
    )
    .join("");
}

async function setBookSold(id, isSold) {
  const { error } = await supabase
    .from("books")
    .update({ sold: isSold })
    .eq("id", id)
    .eq("owner_id", currentUser.id);

  if (error) {
    console.error("Update sold error:", error);
    formMessage.textContent = "تعذر تحديث حالة الكتاب.";
    return;
  }

  await showMyBooks();
}

async function deleteBook(id) {
  if (!confirm("هل تريد حذف هذا الكتاب؟")) return;

  const { data: book } = await supabase
    .from("books")
    .select("photo_url")
    .eq("id", id)
    .eq("owner_id", currentUser.id)
    .maybeSingle();

  const { error } = await supabase
    .from("books")
    .delete()
    .eq("id", id)
    .eq("owner_id", currentUser.id);

  if (error) {
    console.error("Delete book error:", error);
    formMessage.textContent = "تعذر حذف الكتاب.";
    return;
  }

  if (book?.photo_url) {
    const marker = "/object/public/book-photos/";
    const idx = book.photo_url.indexOf(marker);
    if (idx !== -1) {
      const storagePath = decodeURIComponent(
        book.photo_url.slice(idx + marker.length),
      );
      await supabase.storage.from("book-photos").remove([storagePath]);
    }
  }

  await showMyBooks();
}

window.setBookSold = setBookSold;
window.deleteBook = deleteBook;

tabLogin.onclick = () => setAuthMode("login");
tabSignup.onclick = () => setAuthMode("signup");

switchToSignupBtn.onclick = () => {
  setAuthMode("signup");
};

loginForm.onsubmit = async (event) => {
  event.preventDefault();
  hideMessage(loginMessage);
  switchToSignupBtn.classList.add("hidden");

  const email = loginForm.email.value.trim().toLowerCase();
  const password = loginForm.password.value;

  if (!isValidEmail(email)) {
    loginMessageText.textContent = "أدخل بريداً إلكترونياً صحيحاً.";
    loginMessage.classList.remove("hidden");
    return;
  }

  if (!password) {
    loginMessageText.textContent = "أدخل كلمة المرور.";
    loginMessage.classList.remove("hidden");
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("invalid login credentials")) {
      pendingSignupEmail = email;
      loginMessageText.textContent =
        "بيانات الدخول غير صحيحة أو الحساب غير موجود بهذا البريد.";
      switchToSignupBtn.classList.remove("hidden");
    } else {
      loginMessageText.textContent = error.message;
    }
    loginMessage.classList.remove("hidden");
    return;
  }

  currentUser = data.user;
  await loadProfile(currentUser);
  loginForm.reset();
  await showPage();
};

signupForm.onsubmit = async (event) => {
  event.preventDefault();
  hideMessage(signupMessage);

  const firstName = signupForm.firstName.value.trim();
  const lastName = signupForm.lastName.value.trim();
  const email = signupForm.email.value.trim().toLowerCase();
  const password = signupForm.password.value;

  if (firstName.length < 2) {
    return showMessage(signupMessage, "اكتب الاسم الأول (حرفين على الأقل).");
  }
  if (lastName.length < 2) {
    return showMessage(signupMessage, "اكتب اسم العائلة (حرفين على الأقل).");
  }
  if (!isValidEmail(email)) {
    return showMessage(signupMessage, "أدخل بريداً إلكترونياً صحيحاً.");
  }
  if (password.length < 6) {
    return showMessage(
      signupMessage,
      "كلمة المرور يجب أن تكون 6 أحرف على الأقل.",
    );
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
      },
    },
  });

  if (error) {
    return showMessage(signupMessage, error.message);
  }

  signupForm.reset();

  if (!data.session) {
    setAuthMode("login");
    loginMessageText.textContent =
      "تم إنشاء الحساب! يرجى تأكيد البريد الإلكتروني ثم تسجيل الدخول.";
    loginMessage.classList.remove("hidden");
    return;
  }

  currentUser = data.user;
  await loadProfile(currentUser);
  await showPage();
};

logoutButton.onclick = async () => {
  await supabase.auth.signOut();
  currentUser = null;
  currentProfile = null;
  bookForm.classList.add("hidden");
  formMessage.textContent = "";
  setAuthMode("login");
  await showPage();
};

document.getElementById("addBookButton").onclick = () => {
  bookForm.classList.toggle("hidden");
  formMessage.textContent = "";
};

async function smallPhotoBlob(file) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = Math.round((image.height * 600) / image.width);
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Blob failed"))),
      "image/jpeg",
      0.7,
    );
  });
}

bookForm.onsubmit = async (event) => {
  event.preventDefault();
  formMessage.textContent = "";

  if (!currentUser) {
    formMessage.textContent = "سجّل دخولك أولاً.";
    return;
  }

  const formData = new FormData(bookForm);
  const photoFile = formData.get("photo");
  const whatsapp = String(formData.get("whatsapp") ?? "").replace(/\D/g, "");

  if (!/^97[02]5\d{8}$/.test(whatsapp)) {
    formMessage.textContent =
      "رقم الواتساب غير صحيح. اكتب الرقم بالصيغة الدولية مثل 970591234567.";
    bookForm.elements.whatsapp.focus();
    formMessage.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }

  if (!(photoFile instanceof File) || photoFile.size === 0) {
    formMessage.textContent = "يرجى اختيار صورة للكتاب.";
    return;
  }

  try {
    const compressedBlob = await smallPhotoBlob(photoFile);
    const filePath = `${currentUser.id}/${Date.now()}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from("book-photos")
      .upload(filePath, compressedBlob, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: publicData } = supabase.storage
      .from("book-photos")
      .getPublicUrl(filePath);

    const { error: insertError } = await supabase.from("books").insert({
      owner_id: currentUser.id,
      title: String(formData.get("title") ?? "").trim(),
      faculty: String(formData.get("faculty") ?? "").trim(),
      specialty: String(formData.get("specialty") ?? "").trim(),
      course: String(formData.get("course") ?? "").trim(),
      price: Number(formData.get("price") ?? 0),
      whatsapp,
      place: String(formData.get("place") ?? "").trim(),
      notes: String(formData.get("notes") ?? "").trim(),
      photo_url: publicData.publicUrl,
      status: "pending",
      sold: false,
    });

    if (insertError) throw insertError;
  } catch (err) {
    console.error("Add book error:", err);
    formMessage.textContent = "تعذر الحفظ. تأكد من إعداد الـ Storage والصورة.";
    return;
  }

  bookForm.reset();
  bookForm.classList.add("hidden");
  formMessage.textContent = "تم الإرسال! سيظهر كتابك بعد الموافقة.";
  await showMyBooks();
};

fillFaculties(document.getElementById("formFaculty"), "اختر");
setAuthMode("login");

const {
  data: { session },
} = await supabase.auth.getSession();
currentUser = session?.user ?? null;
await loadProfile(currentUser);
await showPage();