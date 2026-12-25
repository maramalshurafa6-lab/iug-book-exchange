import { supabase } from "./supabase-client.js";

const facultyFilter = document.getElementById("facultyFilter");
const bookList = document.getElementById("bookList");
const emptyMessage = document.getElementById("emptyMessage");

async function showBooks() {
  const selectedFaculty = facultyFilter ? facultyFilter.value : "";

  let query = supabase
    .from("books")
    .select("*")
    .eq("status", "approved")
    .eq("sold", false)
    .order("created_at", { ascending: false });

  if (selectedFaculty !== "") {
    query = query.eq("faculty", selectedFaculty);
  }

  const { data: books, error } = await query;

  if (error) {
    console.error("Error loading books:", error);
    bookList.innerHTML = "";
    emptyMessage.textContent = "حدث خطأ أثناء تحميل الكتب.";
    emptyMessage.classList.remove("hidden");
    return;
  }

  emptyMessage.textContent = "لا توجد كتب متاحة.";

  bookList.innerHTML = books
    .map((book) => {
      const text = "تواصل عبر واتساب";
      const style =
        "block text-center bg-[#31081f] text-white cursor-pointer px-4 py-2 rounded-lg hover:bg-[#491030] transition-colors duration-200";
      const cleanPhone = String(book.whatsapp ?? "").replace(/\D/g, "");

      const button = `<a class="${style}" href="https://wa.me/${cleanPhone}" target="_blank" rel="noopener noreferrer">${text}</a>`;
      return bookCard(book, button);
    })
    .join("");

  emptyMessage.classList.toggle("hidden", books.length > 0);
}

const feedbackForm = document.getElementById("feedbackForm");
if (feedbackForm) {
  feedbackForm.onsubmit = async (event) => {
    event.preventDefault();
    const feedback = document.getElementById("feedback");
    const feedbackMessage = document.getElementById("feedbackMessage");
    const text = feedback.value.trim();
    if (!text) return;

    const { error } = await supabase.from("feedback").insert({ message: text });

    if (error) {
      console.error("Feedback error:", error);
      feedbackMessage.textContent = "تعذر إرسال الملاحظة، حاول مرة أخرى.";
      return;
    }

    feedback.value = "";
    feedbackMessage.textContent = "شكراً لك! تم إرسال ملاحظتك.";
  };
}

if (facultyFilter) {
  facultyFilter.onchange = showBooks;
  fillFaculties(facultyFilter, "كل الكليات");
}

showBooks();