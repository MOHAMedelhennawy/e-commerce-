import type { RequestHandler } from "express";
import ProductService from "../../application/services/product.service";
import type CreateProductInputDTO from "../../application/dtos/create.product.dto";
import type ProductResponseDTO from "../../application/dtos/product-response-dto";
import type UpdateProductInputDTO from "../../application/dtos/update-product-dto";

export default class ProductController {
    private service;

    constructor(service: ProductService) {
        this.service = service;
    }

    index: RequestHandler = async (req, res, next) => {
        const products: ProductResponseDTO[] = await this.service.getAllProducts();
        res.status(200).json({
            status: "success",
            data: products
          }
        );
    }

    show: RequestHandler = async (req, res) => {
        const id = req.params.id as string;
        const product = await this.service.getProductByID(id);
        res.status(200).json({
            status: "success",
            data: product
        });
    };

    store: RequestHandler = async (req, res) => {
        const requestBody = req.body as CreateProductInputDTO;
        const product: ProductResponseDTO = await this.service.createProduct(requestBody);

        res.status(201).json({
            status: "success",
            data: product
        });
    };

    update: RequestHandler = async (req, res) => {
        const id = req.params.id as string;
        const requestBody = req.body as UpdateProductInputDTO;
        const updatedProduct: ProductResponseDTO = await this.service.updateProduct(id, requestBody);

        res.status(200).json({
            status: "success",
            data: updatedProduct
        });
    };

    destroy: RequestHandler = async (req, res) => {
        const id = req.params.id as string;
        await this.service.deleteProduct(id);
    
        res.status(200).json({
            status: "success",
        });
    };
}
