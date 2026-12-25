const faculties = {
  eng: "الهندسة",
  it: "تكنولوجيا المعلومات",
  med: "الطب",
  nur: "التمريض",
  hs: "العلوم الصحية",
  sci: "العلوم",
  art: "الآداب",
  sha: "الشريعة والقانون",
  usl: "أصول الدين",
  edu: "التربية",
  com: "الاقتصاد والعلوم الإدارية",
};

function facultyName(key) {
  return faculties[key] ?? "";
}

function fillFaculties(select, firstText) {
  if (!select) return;
  const selected = select.value;
  select.innerHTML = `<option value="">${clean(firstText)}</option>`;

  for (const [key, label] of Object.entries(faculties)) {
    select.innerHTML += `<option value="${key}">${clean(label)}</option>`;
  }

  select.value = selected;
}

function clean(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

function bookCard(book, buttons) {
  const photo = book.photo_url
    ? `<img src="${clean(book.photo_url)}" alt="${clean(book.title)}" class="w-full h-48 object-cover" />`
    : `<div class="h-48 bg-[#808f85]"></div>`;

  const priceText = Number(book.price) > 0 ? `₪${Number(book.price)}` : "مجاني";

  return `
    <article class="bg-white border border-[#dce0d9] rounded-xl overflow-hidden flex flex-col">
      ${photo}
      <div class="p-4 space-y-2 flex-1 flex flex-col">
        <h3 class="text-lg font-bold text-[#31081f]" dir="auto">عنوان الكتاب: ${clean(book.title)}</h3>
        <p class="text-sm"><span class="font-semibold text-[#31081f]">الكلية:</span> ${clean(facultyName(book.faculty))}</p>
        <p class="text-sm" dir="auto"><span class="font-semibold text-[#31081f]">التخصص والمساق:</span> ${clean(book.specialty)} - ${clean(book.course)}</p>
        <p class="font-bold text-[#6b0f1a]">${priceText}</p>
        <p class="text-sm" dir="auto"><span class="font-semibold text-[#31081f]">موقع تسلّم الكتاب:</span> ${clean(book.place)}</p>
        <p class="text-sm" dir="auto"><span class="font-semibold text-[#31081f]">ملاحظات حول الكتاب:</span> ${clean(book.notes)}</p>
        <div class="mt-auto pt-2 space-y-2">
          ${buttons}
        </div>
      </div>
    </article>`;
}