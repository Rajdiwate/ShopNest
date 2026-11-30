import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.models.js";
import { ApiError } from "../utils/apiError.js";

// Every cart call works on the signed-in user's own cart. Names, prices and images come from
// the product itself, never from the request, so a client cannot change what it pays.

const emptyCart = (userId) => ({ _id: null, user: userId, products: [], totalPrice: 0 });

const findProductIndex = (cart, productId) =>
  cart.products.findIndex((product) => product.productId.toString() === String(productId));

const addToCart = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const quantity = Number(req.body.quantity);

    if (!productId || !Number.isInteger(quantity) || quantity < 1)
      return next(new ApiError("A product and a quantity of at least 1 are required", 400));

    const product = await Product.findById(productId);
    if (!product) return next(new ApiError("No such Product Exists", 404));

    const cart =
      (await Cart.findOne({ user: req.user._id })) ?? new Cart({ user: req.user._id, products: [] });

    const productIndex = findProductIndex(cart, productId);
    const inCart = productIndex > -1 ? cart.products[productIndex].quantity : 0;

    if (inCart + quantity > product.stock)
      return next(new ApiError(`Only ${product.stock} of ${product.name} in stock`, 400));

    const line = {
      name: product.name,
      productId: product._id,
      image: product.images?.[0]?.url ?? "",
      price: product.price,
      stock: product.stock,
    };

    if (productIndex > -1) {
      Object.assign(cart.products[productIndex], line, { quantity: inCart + quantity });
    } else {
      cart.products.push({ ...line, quantity });
    }

    cart.calculateTotalPrice();
    await cart.save();
    return res.status(200).json({ success: true, cart });
  } catch (error) {
    return next(new ApiError(error.message, 500));
  }
};

const getCartDetails = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    return res.status(200).json({ success: true, cart: cart ?? emptyCart(req.user._id) });
  } catch (error) {
    return next(new ApiError(error.message, 500));
  }
};

const updateQuantity = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const quantity = Number(req.body.quantity);

    if (!productId || !Number.isInteger(quantity) || quantity < 1)
      return next(new ApiError("A product and a quantity of at least 1 are required", 400));

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return next(new ApiError("Cart does not exist", 404));

    const productIndex = findProductIndex(cart, productId);
    if (productIndex < 0) return next(new ApiError("No such Product Exists", 404));

    const product = await Product.findById(productId);
    if (!product) return next(new ApiError("This product is no longer available", 404));
    if (quantity > product.stock)
      return next(new ApiError(`Only ${product.stock} of ${product.name} in stock`, 400));

    Object.assign(cart.products[productIndex], { quantity, price: product.price, stock: product.stock });

    cart.calculateTotalPrice();
    await cart.save();

    return res.status(200).json({ success: true, cart });
  } catch (error) {
    return next(new ApiError(error.message, 500));
  }
};

const removeItem = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) return next(new ApiError("A product is required", 400));

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return next(new ApiError("Cart does not exist", 404));

    if (findProductIndex(cart, productId) < 0)
      return next(new ApiError("No such Product Exists", 404));

    cart.products = cart.products.filter(
      (product) => product.productId.toString() !== String(productId)
    );

    cart.calculateTotalPrice();
    await cart.save();

    return res.status(200).json({ success: true, cart });
  } catch (error) {
    return next(new ApiError(error.message, 500));
  }
};

export { addToCart, getCartDetails, updateQuantity, removeItem };
