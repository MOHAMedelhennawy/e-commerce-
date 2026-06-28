/// <reference path="./@types/express/index.d.ts" />
import express from "express";
import { prisma } from './infrastructure/database/prisma';
import type { Application } from "express";
import globalErrorHandler from "./presentation/middlewares/global.error.handler";
import ProductRepository from './modules/product/infrastructure/repositories/ProductRepository';
import ProductPersistencMapper from './modules/product/infrastructure/mappers/product.persistenc.mapper';
import ProductService from './modules/product/application/services/product.service';
import ProductController from './modules/product/presentation/controllers/product.controller';
import productRouter from './modules/product/presentation/routes/product.routes';
import UserRepository from './modules/user/infrastructure/repositories/user.repository';
import UserMapper from "./modules/user/infrastructure/mappers/user.mapper";
import RegisterUserService from "./modules/user/application/services/register.user.service";
import UserApplicationMapper from "./modules/user/application/mapper/user.mapper";
import RegisterUserController from "./modules/user/presentation/controller/register.controller";
import RegisterRouter from './modules/user/presentation/routes/register.routes';
import LoginRouter from './modules/user/presentation/routes/login.routes';
import BcryptPasswordHasher from './modules/user/infrastructure/service/bcrypt.password.hasher';
import LoginUserController from './modules/user/presentation/controller/login.controller';
import LoginUser from './modules/user/application/services/login.user.service';
import JwtService from "./modules/user/infrastructure/service/jwt.service";
import cookieParser from "cookie-parser";
import CartRepository from "./modules/cart/infrastructure/repositories/cart.repository";
import CartMapper from "./modules/cart/infrastructure/mappers/cart.mapper";
import AddItemUseCase from "./modules/cart/application/use-cases/add.item.to.cart.use.case";
import CartRouter from "./modules/cart/presentation/routes/cart.routes";
import CartController from "./modules/cart/presentation/controller/cart.controller";
import CartApplicationMapper from "./modules/cart/application/mapper/cart.application.mapper";
import ProductApplicationMapper from "./modules/product/application/mappers/product.application.mapper";
import DeleteItemUseCase from "./modules/cart/application/use-cases/delete.item.from.cart.use.case";
import CheckoutUseCase from "./modules/order/application/use-cases/checkout.order.use.case";
import OrderRepository from "./modules/order/infrastructure/repository/order.repository";
import PrismaUnitOfWork from "./infrastructure/imp/unit.of.work";
import OrderController from "./modules/order/presentation/controller/order.controller";
import OrderRoutes from "./modules/order/presentation/routes/order.routes";
import setupSwagger from "./infrastructure/HTTP/swagger";

const app: Application = express();

app.use(express.json());
app.use(cookieParser());
setupSwagger(app);

const jwtService = new JwtService();

// Product
const productApplicationMapper = new ProductApplicationMapper();
const productRepository = new ProductRepository(prisma.product, new ProductPersistencMapper());
const productService = new ProductService(productRepository, productApplicationMapper)
const productController = new ProductController(productService)
app.use("/api/v1/product", productRouter(productController, jwtService));

// User
const userRepository = new UserRepository(prisma.users, new UserMapper());
const bcryptPasswordHasher = new BcryptPasswordHasher()
const userApplicationMapper = new UserApplicationMapper()

// Register service
const registerService = new RegisterUserService(userRepository, bcryptPasswordHasher, userApplicationMapper, jwtService);
const registerController = new RegisterUserController(registerService);
app.use("/api/v1/register", RegisterRouter(registerController));

// Login service
const loginService = new LoginUser(userRepository, bcryptPasswordHasher, userApplicationMapper, jwtService);
const loginUserController = new LoginUserController(loginService);
app.use("/api/v1/login", LoginRouter(loginUserController))

// Cart
const cartApplicationMapper = new CartApplicationMapper();
const cartRepository = new CartRepository(prisma, prisma.carts, new CartMapper());
const addItemUseCase = new AddItemUseCase(cartRepository, productRepository, cartApplicationMapper);
const deleteItemUseCase = new DeleteItemUseCase(cartRepository, cartApplicationMapper);
const cartController = new CartController(addItemUseCase, deleteItemUseCase);
app.use("/api/v1/cart", CartRouter(cartController, jwtService));

// Order
const uow = new PrismaUnitOfWork()
const orderRepository = new OrderRepository(prisma.orders);
const checkoutService = new CheckoutUseCase(orderRepository, cartRepository, productRepository, uow);
const orderController = new OrderController(checkoutService);
app.use("/api/v1/order", OrderRoutes(orderController, jwtService));


app.use(globalErrorHandler);

export { app };
