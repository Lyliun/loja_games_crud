import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Produto } from '../entities/produto.entity';
import { Categoria } from '../../categoria/entities/categoria.entity';

@Injectable()
export class ProdutoService {
  constructor(
    @InjectRepository(Produto)
    private produtoRepository: Repository<Produto>,

    @InjectRepository(Categoria)
    private categoriaRepository: Repository<Categoria>,
  ) {}

  async findAll(): Promise<Produto[]> {
    return await this.produtoRepository.find({
      relations: ['categoria'],
    });
  }

  async findById(id: number): Promise<Produto> {
    const produto = await this.produtoRepository.findOne({
      where: { id },
      relations: ['categoria'],
    });

    if (!produto) {
      throw new NotFoundException('Produto não encontrado!');
    }

    return produto;
  }

  async findByNome(nome: string): Promise<Produto[]> {
    return await this.produtoRepository.find({
      where: { nome: Like(`%${nome}%`) },
      relations: ['categoria'],
    });
  }

  async create(produto: Produto): Promise<Produto> {
    const categoria = await this.categoriaRepository.findOne({
      where: { id: produto.categoria.id },
    });

    if (!categoria) {
      throw new HttpException(
        'Categoria informada não existe!',
        HttpStatus.BAD_REQUEST,
      );
    }

    produto.categoria = categoria;

    return await this.produtoRepository.save(produto);
  }

  async update(id: number, produto: Produto): Promise<Produto> {
    const buscaProduto = await this.findById(id);

    if (produto.categoria?.id) {
      const categoria = await this.categoriaRepository.findOne({
        where: { id: produto.categoria.id },
      });

      if (!categoria) {
        throw new HttpException(
          'Categoria informada não existe!',
          HttpStatus.BAD_REQUEST,
        );
      }

      buscaProduto.categoria = categoria;
    }

    Object.assign(buscaProduto, produto);

    return await this.produtoRepository.save(buscaProduto);
  }

  async delete(id: number): Promise<void> {
    const produto = await this.findById(id);
    await this.produtoRepository.delete(produto.id);
  }
}
