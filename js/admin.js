import { supabase } from "./supabase-client.js";

async function showPending() {
  const pendingList = document.getElementById("pendingList");
  const nothing = document.getElementById("nothing");

  const { data: books, error } = await supabase
    .from("books")
    .select(`
      *,
      profiles:owner_id (email)
    `)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading pending books:", error);
    pendingList.innerHTML = "";
    nothing.textContent = "حدث خطأ أثناء تحميل الكتب المعلقة.";
    nothing.classList.remove("hidden");
    return;
  }

  nothing.textContent = "لا توجد كتب بانتظار المراجعة.";

  pendingList.innerHTML = books
    .map((book) => {
      const ownerEmail = book.profiles?.email ?? book.owner_id ?? "";

      return bookCard(
        book,
        `
        <p dir="ltr" class="text-left text-sm">${clean(book.whatsapp)} - ${clean(ownerEmail)}</p>
        <div class="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            class="bg-[#31081f] text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-[#491030] transition-colors duration-200"
            onclick="reviewBook('${book.id}', 'approved')"
          >
            Approve
          </button>
          <button
            type="button"
            class="text-[#6b0f1a] border border-[#6b0f1a]/30 px-4 py-2 rounded-lg cursor-pointer hover:bg-[#6b0f1a] hover:text-white hover:border-[#6b0f1a] transition-colors duration-200"
            onclick="reviewBook('${book.id}', 'rejected')"
          >
            Reject
          </button>
        </div>`,
      );
    })
    .join("");

  nothing.classList.toggle("hidden", books.length > 0);
}

async function showMessages() {
  const list = document.getElementById("messages");
  const empty = document.getElementById("noMessages");

  const { data: messages, error } = await supabase
    .from("feedback")
    .select("id, message, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading feedback:", error);
    list.innerHTML = "";
    empty.textContent = "حدث خطأ أثناء تحميل الرسائل.";
    empty.classList.remove("hidden");
    return;
  }

  empty.textContent = "لا توجد رسائل.";

  list.innerHTML = messages
    .map(
      (item) => `
      <li class="bg-white border border-[#dce0d9] rounded-lg p-3 flex items-center justify-between gap-4">
        <span dir="auto">${clean(item.message)}</span>
        <button
          type="button"
          class="text-sm text-[#6b0f1a] px-2.5 py-1 rounded-md cursor-pointer hover:bg-[#fdf2f4] transition-colors duration-200 shrink-0"
          onclick="deleteMessage('${item.id}')"
        >
          حذف
        </button>
      </li>`,
    )
    .join("");

  empty.classList.toggle("hidden", messages.length > 0);
}

async function reviewBook(id, status) {
  const { error } = await supabase
    .from("books")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error("Review error:", error);
    alert("تعذر تحديث حالة الكتاب.");
    return;
  }

  showPending();
}

async function deleteMessage(id) {
  if (!confirm("هل تريد حذف هذه الرسالة؟")) return;

  const { error } = await supabase
    .from("feedback")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Delete message error:", error);
    alert("تعذر حذف الرسالة.");
    return;
  }

  showMessages();
}

window.reviewBook = reviewBook;
window.deleteMessage = deleteMessage;