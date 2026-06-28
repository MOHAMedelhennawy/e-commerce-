import type { Application, Request, Response } from "express";
import swaggerUi from "swagger-ui-express";
import logger from "./logger";
import config from "../../config/env";

const URL = config.URL;

const swaggerSpec = {
    openapi: "3.0.0",
    info: {
      title: "E-commerce API Docs",
      version: "1.0.0",
      description:
        "REST API for the e-commerce backend. Authenticated routes use an httpOnly `token` cookie set by register/login.",
    },
    servers: [
      {
        url: URL,
        description: "Local development",
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
        },
      },
      schemas: {
        RegisterUserInput: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 100, example: "Jane Doe" },
            email: { type: "string", format: "email", example: "jane@example.com" },
            password: { type: "string", minLength: 10, maxLength: 255, format: "password" },
          },
        },
        LoginUserInput: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email", example: "jane@example.com" },
            password: { type: "string", example: "password123" },
          },
        },
        AuthSuccessResponse: {
          type: "object",
          properties: {
            status: { type: "string", example: "success" },
            message: { type: "string" },
          },
        },
        Product: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            title: { type: "string" },
            price: { type: "number" },
            stock: { type: "integer" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        CreateProductInput: {
          type: "object",
          required: ["title", "stock", "price"],
          properties: {
            title: { type: "string", example: "Wireless Mouse" },
            stock: { type: "integer", minimum: 0, example: 50 },
            price: { type: "number", minimum: 0, example: 29.99 },
          },
        },
        UpdateProductInput: {
          type: "object",
          properties: {
            title: { type: "string", example: "Wireless Mouse Pro" },
            stock: { type: "integer", minimum: 0, example: 40 },
            price: { type: "number", minimum: 0, example: 34.99 },
          },
        },
        ProductListResponse: {
          type: "object",
          properties: {
            status: { type: "string", example: "success" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Product" },
            },
          },
        },
        ProductResponse: {
          type: "object",
          properties: {
            status: { type: "string", example: "success" },
            data: { $ref: "#/components/schemas/Product" },
          },
        },
        ProductDeleteResponse: {
          type: "object",
          properties: {
            status: { type: "string", example: "success" },
          },
        },
        AddCartItemInput: {
          type: "object",
          required: ["product_id"],
          properties: {
            product_id: { type: "string", format: "uuid" },
          },
        },
        CartItem: {
          type: "object",
          properties: {
            product_id: { type: "string", format: "uuid" },
            price: { type: "number" },
            quantity: { type: "integer" },
            subtotal: { type: "number" },
          },
        },
        CartResponse: {
          type: "object",
          properties: {
            status: { type: "string", example: "success" },
            data: {
              type: "object",
              properties: {
                cart_total: { type: "number" },
                items_count: { type: "integer" },
                items: {
                  type: "array",
                  items: { $ref: "#/components/schemas/CartItem" },
                },
              },
            },
          },
        },
        CheckoutResponse: {
          type: "object",
          properties: {
            status: { type: "string", example: "success" },
            message: { type: "string", example: "Order placed successfully" },
          },
        },
        ApiError: {
          type: "object",
          properties: {
            status: { type: "string", example: "fail" },
            message: { type: "string" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: { type: "string" },
                  message: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
    paths: {
      "/api/v1/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          description: "Creates a user account and sets the auth token cookie.",
          security: [],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RegisterUserInput" },
              },
            },
          },
          responses: {
            201: {
              description: "User registered",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/AuthSuccessResponse" },
                },
              },
            },
            400: {
              description: "Validation error or already authenticated",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
            409: {
              description: "Email already in use",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
          },
        },
      },
      "/api/v1/login": {
        post: {
          tags: ["Auth"],
          summary: "Log in",
          description: "Authenticates a user and sets the auth token cookie.",
          security: [],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginUserInput" },
              },
            },
          },
          responses: {
            200: {
              description: "Logged in",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/AuthSuccessResponse" },
                },
              },
            },
            400: {
              description: "Validation error or already authenticated",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
            401: {
              description: "Invalid credentials",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
          },
        },
      },
      "/api/v1/product/all": {
        get: {
          tags: ["Products"],
          summary: "List all products",
          security: [],
          responses: {
            200: {
              description: "Product list",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ProductListResponse" },
                },
              },
            },
          },
        },
      },
      "/api/v1/product/{id}": {
        get: {
          tags: ["Products"],
          summary: "Get product by ID",
          security: [],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Product details",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ProductResponse" },
                },
              },
            },
            404: {
              description: "Product not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
          },
        },
        put: {
          tags: ["Products"],
          summary: "Update a product",
          description: "Requires an authenticated admin user.",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateProductInput" },
              },
            },
          },
          responses: {
            200: {
              description: "Product updated",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ProductResponse" },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — admin only" },
            404: {
              description: "Product not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Products"],
          summary: "Delete a product",
          description: "Requires an authenticated admin user.",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Product deleted",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ProductDeleteResponse" },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — admin only" },
            404: {
              description: "Product not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
          },
        },
      },
      "/api/v1/product": {
        post: {
          tags: ["Products"],
          summary: "Create a product",
          description: "Requires an authenticated admin user.",
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateProductInput" },
              },
            },
          },
          responses: {
            201: {
              description: "Product created",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ProductResponse" },
                },
              },
            },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden — admin only" },
          },
        },
      },
      "/api/v1/cart/item": {
        post: {
          tags: ["Cart"],
          summary: "Add item to cart",
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AddCartItemInput" },
              },
            },
          },
          responses: {
            200: {
              description: "Updated cart",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/CartResponse" },
                },
              },
            },
            401: { description: "Unauthorized" },
            404: {
              description: "Product not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
          },
        },
      },
      "/api/v1/cart/item/{product_id}": {
        delete: {
          tags: ["Cart"],
          summary: "Remove item from cart",
          security: [{ cookieAuth: [] }],
          parameters: [
            {
              name: "product_id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Updated cart",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/CartResponse" },
                },
              },
            },
            401: { description: "Unauthorized" },
            404: {
              description: "Cart item not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
          },
        },
      },
      "/api/v1/order/checkout": {
        post: {
          tags: ["Orders"],
          summary: "Checkout cart",
          description: "Places an order from the authenticated user's cart.",
          security: [{ cookieAuth: [] }],
          responses: {
            201: {
              description: "Order placed",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/CheckoutResponse" },
                },
              },
            },
            401: { description: "Unauthorized" },
            404: {
              description: "Cart not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
            409: {
              description: "Insufficient stock",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ApiError" },
                },
              },
            },
          },
        },
      },
    },
};

const setupSwagger = (app: Application): void => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.get("/api-docs.json", (_req: Request, res: Response) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });
  logger.info("Swagger docs available at /api-docs");
};

export default setupSwagger;
