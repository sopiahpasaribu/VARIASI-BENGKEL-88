const authService = require('../services/AuthService');

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username dan password wajib diisi' });
    }

    const result = await authService.login(username, password);
    
    return res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: result
    });
  } catch (error) {
    return res.status(401).json({ success: false, message: error.message });
  }
};

exports.me = async (req, res) => {
  try {
    // req.user diset oleh auth middleware
    return res.status(200).json({
      success: true,
      message: 'Data user berhasil diambil',
      data: req.user
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server' });
  }
};
