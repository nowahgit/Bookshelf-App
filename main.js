// Konstanta untuk kunci penyimpanan lokal
const STORAGE_KEY = 'BOOKSHELF_APP_DATA';

// State penyimpanan buku
let books = [];

// Fungsi bantu untuk mengambil elemen DOM dengan aman
const getElement = (id) => document.getElementById(id);

// Menghasilkan ID unik berdasarkan timestamp (Kriteria Wajib)
function generateId() {
    return +new Date();
}

// Memeriksa keberadaan penyimpanan lokal
function isStorageExist() {
    if (typeof (Storage) === 'undefined') {
        alert('Browser Anda tidak mendukung local storage');
        return false;
    }
    return true;
}

// Menyimpan data ke local storage (Kriteria Wajib)
function saveData() {
    if (isStorageExist()) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
        renderBooks();
    }
}

// Memuat data dari local storage (Kriteria Wajib)
function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    if (serializedData) {
        books = JSON.parse(serializedData);
    }
    renderBooks();
}

// Mencari buku berdasarkan ID
function findBook(bookId) {
    return books.find(book => book.id === bookId) || null;
}

// Mencari indeks buku berdasarkan ID
function findBookIndex(bookId) {
    return books.findIndex(book => book.id === bookId);
}

// Fungsi Tambah Buku (Kriteria Wajib)
function addBook() {
    const title = getElement('bookFormTitle').value;
    const author = getElement('bookFormAuthor').value;
    const year = parseInt(getElement('bookFormYear').value);
    const isComplete = getElement('bookFormIsComplete').checked;

    const bookObject = {
        id: generateId(),
        title,
        author,
        year,
        isComplete
    };

    books.push(bookObject);
    saveData();
    getElement('bookForm').reset();
    updateSubmitButtonText();
}

// Fungsi Pindah Rak (Kriteria Wajib)
function toggleBookStatus(bookId) {
    const bookTarget = findBook(bookId);
    if (bookTarget) {
        bookTarget.isComplete = !bookTarget.isComplete;
        saveData();
    }
}

// Fungsi Hapus Buku (Kriteria Wajib)
function removeBook(bookId) {
    const bookTargetIndex = findBookIndex(bookId);
    if (bookTargetIndex !== -1) {
        books.splice(bookTargetIndex, 1);
        saveData();
    }
}

// Fungsi Edit Buku (Kriteria Opsional)
function editBook(bookId) {
    const bookTarget = findBook(bookId);
    if (bookTarget) {
        getElement('bookFormTitle').value = bookTarget.title;
        getElement('bookFormAuthor').value = bookTarget.author;
        getElement('bookFormYear').value = bookTarget.year;
        getElement('bookFormIsComplete').checked = bookTarget.isComplete;

        getElement('bookForm').setAttribute('data-editing-id', bookId);
        updateSubmitButtonText();
        getElement('bookForm').scrollIntoView({ behavior: 'smooth' });
    }
}

// Update teks tombol submit
function updateSubmitButtonText() {
    const isComplete = getElement('bookFormIsComplete').checked;
    const isEditing = getElement('bookForm').hasAttribute('data-editing-id');
    const span = getElement('bookFormSubmit').querySelector('span');

    getElement('bookFormSubmit').firstChild.textContent = isEditing ? 'Update Buku ke rak ' : 'Masukkan Buku ke rak ';
    span.textContent = isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
}

// Membuat elemen buku (Kepatuhan data-testid wajib)
function makeBookElement(bookObject) {
    const { id, title, author, year, isComplete } = bookObject;

    const container = document.createElement('div');
    container.setAttribute('data-bookid', id);
    container.setAttribute('data-testid', 'bookItem');

    container.innerHTML = `
    <h3 data-testid="bookItemTitle">${title}</h3>
    <p data-testid="bookItemAuthor">Penulis: ${author}</p>
    <p data-testid="bookItemYear">Tahun: ${year}</p>
    <div class="book-actions">
      <button data-testid="bookItemIsCompleteButton">${isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca'}</button>
      <button data-testid="bookItemDeleteButton">Hapus buku</button>
      <button data-testid="bookItemEditButton">Edit buku</button>
    </div>
  `;

    // Event Listeners untuk tombol
    container.querySelector('[data-testid="bookItemIsCompleteButton"]').onclick = () => toggleBookStatus(id);
    container.querySelector('[data-testid="bookItemDeleteButton"]').onclick = () => {
        if (confirm(`Hapus buku "${title}"?`)) removeBook(id);
    };
    container.querySelector('[data-testid="bookItemEditButton"]').onclick = () => editBook(id);

    return container;
}

// Fungsi Render (Integrasi Fitur Pencarian)
function renderBooks() {
    const searchQuery = getElement('searchBookTitle').value.toLowerCase();
    const incompleteList = getElement('incompleteBookList');
    const completeList = getElement('completeBookList');

    incompleteList.innerHTML = '';
    completeList.innerHTML = '';

    for (const book of books) {
        if (book.title.toLowerCase().includes(searchQuery)) {
            const element = makeBookElement(book);
            if (book.isComplete) {
                completeList.append(element);
            } else {
                incompleteList.append(element);
            }
        }
    }
}

// Inisialisasi saat DOM siap
document.addEventListener('DOMContentLoaded', () => {
    if (isStorageExist()) loadDataFromStorage();

    getElement('bookForm').onsubmit = (e) => {
        e.preventDefault();
        const editingId = getElement('bookForm').getAttribute('data-editing-id');

        if (editingId) {
            const index = findBookIndex(parseInt(editingId));
            if (index !== -1) {
                books[index] = {
                    ...books[index],
                    title: getElement('bookFormTitle').value,
                    author: getElement('bookFormAuthor').value,
                    year: parseInt(getElement('bookFormYear').value),
                    isComplete: getElement('bookFormIsComplete').checked
                };
                saveData();
                getElement('bookForm').removeAttribute('data-editing-id');
                getElement('bookForm').reset();
                updateSubmitButtonText();
            }
        } else {
            addBook();
        }
    };

    getElement('searchBook').onsubmit = (e) => {
        e.preventDefault();
        renderBooks();
    };

    // Tambahan: Pencarian real-time agar lebih responsif
    getElement('searchBookTitle').oninput = () => renderBooks();

    getElement('bookFormIsComplete').onchange = () => updateSubmitButtonText();
});
