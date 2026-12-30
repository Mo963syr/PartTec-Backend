const User = require('../models/user.model');
const Order = require('../models/order.model');
const DollarPrice = require('../models/dollarPrice.model');

exports.getDashboardStats = async (req, res) => {
  try {
    const usersCount = await User.countDocuments();
    const ordersCount = await Order.countDocuments();
    const deliveredOrdersCount = await Order.countDocuments({
      status: 'تم التوصيل',
    });
    const deliveryUsersCount = await User.countDocuments({ role: 'delevery' });
    const adminUsersCount = await User.countDocuments({ role: 'admin' });
    const sellerUsersCount = await User.countDocuments({ role: 'seller' });

    res.json({
      usersCount,
      ordersCount,
      deliveredOrdersCount,
      deliveryUsersCount,
      adminUsersCount,
      sellerUsersCount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getDollarPrice = async (req, res) => {
  try {
    const setting = await DollarPrice.findById('dollar-price');
    if (!setting) {
      return res.status(404).json({ error: 'Dollar price has not been set' });
    }

    res.json({
      dollarPrice: setting.dollarPrice,
      lastModifiedAt: setting.lastModifiedAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateDollarPrice = async (req, res) => {
  const { dollarPrice } = req.body;
  if (
    typeof dollarPrice !== 'number' ||
    !Number.isFinite(dollarPrice) ||
    dollarPrice <= 0
  ) {
    return res
      .status(400)
      .json({ error: 'dollarPrice must be a positive number' });
  }

  try {
    const setting = await DollarPrice.findByIdAndUpdate(
      'dollar-price',
      {
        $set: {
          dollarPrice,
          lastModifiedAt: new Date(),
        },
      },
      { new: true, upsert: true, runValidators: true },
    );

    res.json({
      dollarPrice: setting.dollarPrice,
      lastModifiedAt: setting.lastModifiedAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
