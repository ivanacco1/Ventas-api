const express = require('express');
const {
  getAllSales,
  getSaleById,
  createSale,
  deleteSale
} = require('../controllers/salesController');

const router = express.Router();

router.get('/', getAllSales);
router.get('/:id', getSaleById);
router.post('/', createSale);
router.delete('/:id', deleteSale);

module.exports = router;