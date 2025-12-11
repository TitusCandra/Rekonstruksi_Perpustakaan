const pool = require("../config/db");

exports.createBook = async (req, res) => {
  try {
    const { judul, penulis, penerbit, tahun_terbit, kategori, jumlah_stok } =
      req.body;
    if (!judul || !penulis || !kategori || jumlah_stok === undefined)
      return res
        .status(400)
        .json({
          message: "Field wajib: judul, penulis, kategori, jumlah_stok.",
        });
    const sql =
      "INSERT INTO books (judul, penulis, penerbit, tahun_terbit, kategori, jumlah_stok) VALUES (?, ?, ?, ?, ?, ?)";
    const [result] = await pool.query(sql, [
      judul,
      penulis,
      penerbit,
      tahun_terbit,
      kategori,
      jumlah_stok,
    ]);
    res
      .status(201)
      .json({ message: "Buku berhasil ditambahkan", bookId: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getAllBooks = async (req, res) => {
  try {
    const [books] = await pool.query("SELECT * FROM books ORDER BY judul ASC");
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getBookById = async (req, res) => {
  try {
    const { id } = req.params;
    const [books] = await pool.query("SELECT * FROM books WHERE id = ?", [id]);
    if (books.length === 0)
      return res.status(404).json({ message: "Buku tidak ditemukan." });
    res.status(200).json(books[0]);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { judul, penulis, penerbit, tahun_terbit, kategori, jumlah_stok } =
      req.body;
    if (!judul || !penulis || !kategori || jumlah_stok === undefined)
      return res
        .status(400)
        .json({
          message: "Field wajib: judul, penulis, kategori, jumlah_stok.",
        });
    const sql =
      "UPDATE books SET judul = ?, penulis = ?, penerbit = ?, tahun_terbit = ?, kategori = ?, jumlah_stok = ? WHERE id = ?";
    const [result] = await pool.query(sql, [
      judul,
      penulis,
      penerbit,
      tahun_terbit,
      kategori,
      jumlah_stok,
      id,
    ]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Buku tidak ditemukan." });
    res.status(200).json({ message: "Buku berhasil diperbarui." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query("DELETE FROM books WHERE id = ?", [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Buku tidak ditemukan." });
    res.status(200).json({ message: "Buku berhasil dihapus." });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2")
      return res
        .status(400)
        .json({ message: "Buku gagal dihapus, masih dalam transaksi aktif." });
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
