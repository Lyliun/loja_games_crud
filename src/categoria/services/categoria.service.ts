import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Categoria } from '../entities/categoria.entity';

@Injectable()
export class CategoriaService {
  constructor(
    @InjectRepository(Categoria)
    private categoriaRepository: Repository<Categoria>,
  ) {}

  async findAll(): Promise<Categoria[]> {
    return await this.categoriaRepository.find({
      relations: ['produtos'],
    });
  }

  async findById(id: number): Promise<Categoria> {
    const categoria = await this.categoriaRepository.findOne({
      where: { id },
      relations: ['produtos'],
    });

    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada!');
    }

    return categoria;
  }

  async findByTipo(tipo: string): Promise<Categoria[]> {
    return await this.categoriaRepository.find({
      where: { tipo: ILike(`%${tipo}%`) },
      relations: ['produtos'],
    });
  }

  async create(categoria: Categoria): Promise<Categoria> {
    if (!categoria.tipo) {
      throw new HttpException(
        'O campo "tipo" é obrigatório.',
        HttpStatus.BAD_REQUEST,
      );
    }

    return await this.categoriaRepository.save(categoria);
  }

  async update(id: number, categoria: Categoria): Promise<Categoria> {
    const buscaCategoria = await this.findById(id);

    Object.assign(buscaCategoria, categoria);

    return await this.categoriaRepository.save(buscaCategoria);
  }

  async delete(id: number): Promise<void> {
    const categoria = await this.findById(id);

    await this.categoriaRepository.delete(categoria.id);
  }
}
