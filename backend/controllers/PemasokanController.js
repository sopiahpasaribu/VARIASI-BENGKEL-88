const pemasokanService = require('../services/PemasokanService');

exports.getAll = async (req, res) => {
  try {
    const data = await pemasokanService.getAllPemasokan();
    return res.status(200).json({ success: true, message: 'Data pemasokan berhasil diambil', data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const data = await pemasokanService.getPemasokanById(req.params.id);
    if (!data) return res.status(404).json({ success: false, message: 'Data tidak ditemukan' });
    return res.status(200).json({ success: true, message: 'Data pemasokan berhasil diambil', data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const data = await pemasokanService.createPemasokan(req.body, req.user.id);
    return res.status(201).json({ success: true, message: 'Data pemasokan berhasil disimpan', data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const data = await pemasokanService.updatePemasokan(req.params.id, req.body, req.user.id);
    return res.status(200).json({ success: true, message: 'Data pemasokan berhasil diupdate', data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const success = await pemasokanService.deletePemasokan(req.params.id);
    if (!success) return res.status(404).json({ success: false, message: 'Data tidak ditemukan' });
    return res.status(200).json({ success: true, message: 'Data pemasokan berhasil dihapus' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
