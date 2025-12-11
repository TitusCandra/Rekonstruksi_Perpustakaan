const pool = require("../config/db");

// --- PENGATURAN DENDA ---
const DENDA_PER_HARI = 5000;

// Admin mencatat peminjaman
exports.borrowBook = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { user_id, book_id, tanggal_jatuh_tempo } = req.body;

    if (!user_id || !book_id || !tanggal_jatuh_tempo) {
      return res
        .status(400)
        .json({
          message: "User ID, Book ID, dan Tanggal Jatuh Tempo wajib diisi.",
        });
    }

    if (new Date(tanggal_jatuh_tempo) < new Date().setHours(0, 0, 0, 0)) {
      return res
        .status(400)
        .json({
          message: "Tanggal jatuh tempo tidak boleh tanggal yang sudah lewat.",
        });
    }

    await connection.beginTransaction();

    const [books] = await connection.query(
      "SELECT jumlah_stok FROM books WHERE id = ? FOR UPDATE",
      [book_id]
    );
    if (books.length === 0)
      throw new Error("Buku dengan ID tersebut tidak ditemukan.");
    if (books[0].jumlah_stok <= 0) throw new Error("Stok buku habis.");

    await connection.query(
      "UPDATE books SET jumlah_stok = jumlah_stok - 1 WHERE id = ?",
      [book_id]
    );

    const tanggal_pinjam = new Date();
    const sqlInsert =
      "INSERT INTO transactions (user_id, book_id, tanggal_pinjam, tanggal_jatuh_tempo, status) VALUES (?, ?, ?, ?, ?)";
    await connection.query(sqlInsert, [
      user_id,
      book_id,
      tanggal_pinjam.toISOString().slice(0, 10),
      tanggal_jatuh_tempo,
      "dipinjam",
    ]);

    await connection.commit();
    res.status(201).json({ message: "Buku berhasil dipinjamkan." });
  } catch (error) {
    await connection.rollback();
    res
      .status(500)
      .json({ message: "Gagal memproses peminjaman", error: error.message });
  } finally {
    connection.release();
  }
};

// Admin memproses pengembalian
exports.returnBook = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { transaction_id } = req.body;
    await connection.beginTransaction();

    const [transactions] = await connection.query(
      'SELECT * FROM transactions WHERE id = ? AND status = "dipinjam" FOR UPDATE',
      [transaction_id]
    );
    if (transactions.length === 0)
      throw new Error(
        "Transaksi tidak ditemukan atau buku sudah dikembalikan."
      );

    const transaction = transactions[0];
    const tanggal_kembali = new Date();
    const tanggal_jatuh_tempo = new Date(transaction.tanggal_jatuh_tempo);
    let denda = 0;

    if (tanggal_kembali > tanggal_jatuh_tempo) {
      const selisihWaktu =
        tanggal_kembali.getTime() - tanggal_jatuh_tempo.getTime();
      const selisihHari = Math.ceil(selisihWaktu / (1000 * 3600 * 24));
      denda = selisihHari * DENDA_PER_HARI;
    }

    await connection.query(
      'UPDATE transactions SET status = "dikembalikan", tanggal_kembali = ?, denda = ? WHERE id = ?',
      [tanggal_kembali.toISOString().slice(0, 10), denda, transaction_id]
    );
    await connection.query(
      "UPDATE books SET jumlah_stok = jumlah_stok + 1 WHERE id = ?",
      [transaction.book_id]
    );

    await connection.commit();
    res
      .status(200)
      .json({ message: "Buku berhasil dikembalikan.", denda: denda });
  } catch (error) {
    await connection.rollback();
    res
      .status(500)
      .json({ message: "Gagal mengembalikan buku", error: error.message });
  } finally {
    connection.release();
  }
};

// Admin melihat semua transaksi
exports.getAllTransactions = async (req, res) => {
  try {
    const sql = `
            SELECT t.id, t.tanggal_pinjam, t.tanggal_jatuh_tempo, t.tanggal_kembali, t.status, t.denda,
                   u.username, u.nama_lengkap, b.judul 
            FROM transactions t JOIN users u ON t.user_id = u.id JOIN books b ON t.book_id = b.id
            ORDER BY t.created_at DESC`;
    const [transactions] = await pool.query(sql);
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Member melihat transaksinya sendiri
exports.getUserTransactions = async (req, res) => {
  try {
    const user_id = req.user.id;
    const sql = `
            SELECT t.id, t.tanggal_pinjam, t.tanggal_jatuh_tempo, t.tanggal_kembali, t.status, t.denda, 
                   b.judul, b.penulis, b.kategori
            FROM transactions t JOIN books b ON t.book_id = b.id
            WHERE t.user_id = ? ORDER BY t.created_at DESC`;
    const [transactions] = await pool.query(sql, [user_id]);
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
