import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export interface DadosBancariosDto {
  banco: string;
  agencia: string;
  conta: string;
  tipoConta?: 'Corrente' | 'Poupança' | 'Pagamento';
  tipoChavePix?: 'CPF' | 'E-mail' | 'Telefone' | 'Aleatória';
  chavePix?: string;
}

export interface ColaboradorDto {
  nome?: string;
  cpf?: string;
  email?: string;
  telefone?: string;
  dataNascimento?: string;
  dataAdmissao?: string;
  cargo?: string;
  regime?: 'CLT' | 'PJ' | 'DIARISTA';
  remuneracao?: number;
  status?: 'Ativo' | 'Férias' | 'Afastado' | 'Desligado' | 'ATIVO' | 'AFASTADO' | 'DESLIGADO';
  motivoAfastamento?: string;
  dataAfastamento?: string;
  dadosBancarios?: DadosBancariosDto;
  observacoes?: string;
}

export interface AfastarColaboradorDto {
  status: 'Afastado' | 'Desligado' | 'AFASTADO' | 'DESLIGADO';
  motivo: string;
}

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function limparCpf(cpf: string): string {
  return cpf.replace(/\D/g, '');
}

/** RN01 — validação algorítmica oficial de CPF (módulo 11). */
export function validarCpf(cpf: string): boolean {
  const limpo = limparCpf(cpf);
  if (limpo.length !== 11 || /^(\d)\1{10}$/.test(limpo)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += Number.parseInt(limpo.charAt(i), 10) * (10 - i);
  }
  let dv1 = 11 - (soma % 11);
  if (dv1 >= 10) dv1 = 0;
  if (dv1 !== Number.parseInt(limpo.charAt(9), 10)) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += Number.parseInt(limpo.charAt(i), 10) * (11 - i);
  }
  let dv2 = 11 - (soma % 11);
  if (dv2 >= 10) dv2 = 0;
  return dv2 === Number.parseInt(limpo.charAt(10), 10);
}

function textoObrigatorio(
  dados: Record<string, unknown>,
  chave: string,
  min: number,
  max: number,
  erros: string[],
): string | undefined {
  const valor = dados[chave];
  if (typeof valor !== 'string') {
    erros.push(`${chave} é obrigatório e deve ser um texto.`);
    return undefined;
  }
  const limpo = valor.trim();
  if (limpo.length < min || limpo.length > max) {
    erros.push(`${chave} deve ter entre ${min} e ${max} caracteres.`);
  }
  return limpo;
}

function validarDadosBancarios(
  raw: unknown,
  erros: string[],
): DadosBancariosDto | undefined {
  if (!raw || typeof raw !== 'object') {
    erros.push('dadosBancarios é obrigatório.');
    return undefined;
  }
  const b = raw as Record<string, unknown>;
  const banco = textoObrigatorio(b, 'banco', 1, 120, erros) ?? '';
  const agencia = textoObrigatorio(b, 'agencia', 1, 10, erros) ?? '';
  const conta = textoObrigatorio(b, 'conta', 1, 20, erros) ?? '';
  const chavePix =
    typeof b.chavePix === 'string' && b.chavePix.trim()
      ? b.chavePix.trim()
      : undefined;
  if (chavePix && chavePix.length > 255) {
    erros.push('chavePix deve ter até 255 caracteres.');
  }

  return {
    banco,
    agencia,
    conta,
    ...(typeof b.tipoConta === 'string'
      ? { tipoConta: b.tipoConta as DadosBancariosDto['tipoConta'] }
      : {}),
    ...(typeof b.tipoChavePix === 'string'
      ? { tipoChavePix: b.tipoChavePix as DadosBancariosDto['tipoChavePix'] }
      : {}),
    ...(chavePix ? { chavePix } : {}),
  };
}

export function validarColaborador(
  corpo: unknown,
  atualizacao = false,
): ColaboradorDto {
  const dados = (
    corpo && typeof corpo === 'object' ? corpo : {}
  ) as Record<string, unknown>;
  const erros: string[] = [];
  const resultado: ColaboradorDto = {};

  if (!atualizacao || dados.nome !== undefined) {
    resultado.nome = textoObrigatorio(dados, 'nome', 3, 255, erros);
  }

  if (!atualizacao || dados.cpf !== undefined) {
    const cpfRaw = typeof dados.cpf === 'string' ? limparCpf(dados.cpf) : '';
    if (!validarCpf(cpfRaw)) {
      erros.push('CPF inválido (RN01).');
    } else {
      resultado.cpf = cpfRaw;
    }
  }

  if (!atualizacao || dados.email !== undefined) {
    const emailRaw =
      typeof dados.email === 'string' ? dados.email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(emailRaw) || emailRaw.length > 254) {
      erros.push('E-mail inválido.');
    } else {
      resultado.email = emailRaw;
    }
  }

  if (!atualizacao || dados.cargo !== undefined) {
    resultado.cargo = textoObrigatorio(dados, 'cargo', 2, 100, erros);
  }

  if (!atualizacao || dados.regime !== undefined) {
    const regime = typeof dados.regime === 'string' ? dados.regime.toUpperCase() : '';
    if (!['CLT', 'PJ', 'DIARISTA'].includes(regime)) {
      erros.push('regime deve ser CLT, PJ ou DIARISTA.');
    } else {
      resultado.regime = regime as ColaboradorDto['regime'];
    }
  }

  if (!atualizacao || dados.dataAdmissao !== undefined) {
    const dataAdmissao =
      typeof dados.dataAdmissao === 'string' ? dados.dataAdmissao.slice(0, 10) : '';
    if (!DATA_ISO.test(dataAdmissao)) {
      erros.push('dataAdmissao deve estar no formato AAAA-MM-DD.');
    } else {
      resultado.dataAdmissao = dataAdmissao;
    }
  }

  if (dados.status !== undefined) {
    const status = String(dados.status);
    const validos = [
      'Ativo',
      'Férias',
      'Afastado',
      'Desligado',
      'ATIVO',
      'AFASTADO',
      'DESLIGADO',
    ];
    if (!validos.includes(status)) {
      erros.push('status inválido.');
    } else {
      resultado.status = status as ColaboradorDto['status'];
    }
  }

  if (!atualizacao || dados.dadosBancarios !== undefined) {
    resultado.dadosBancarios = validarDadosBancarios(dados.dadosBancarios, erros);
  }

  if (typeof dados.telefone === 'string') resultado.telefone = dados.telefone.trim();
  if (typeof dados.dataNascimento === 'string') {
    resultado.dataNascimento = dados.dataNascimento.trim();
  }
  if (typeof dados.remuneracao === 'number' && !Number.isNaN(dados.remuneracao)) {
    resultado.remuneracao = dados.remuneracao;
  }
  if (typeof dados.motivoAfastamento === 'string') {
    resultado.motivoAfastamento = dados.motivoAfastamento.trim();
  }
  if (typeof dados.dataAfastamento === 'string') {
    resultado.dataAfastamento = dados.dataAfastamento.trim();
  }
  if (typeof dados.observacoes === 'string') {
    resultado.observacoes = dados.observacoes.trim();
  }

  if (erros.length > 0) {
    throw new BadRequestException(erros);
  }
  return resultado;
}

export function validarAfastamento(corpo: unknown): AfastarColaboradorDto {
  const dados = (
    corpo && typeof corpo === 'object' ? corpo : {}
  ) as Record<string, unknown>;
  const erros: string[] = [];
  const motivo = textoObrigatorio(dados, 'motivo', 3, 500, erros) ?? '';
  const status = typeof dados.status === 'string' ? dados.status : '';
  if (!['Afastado', 'Desligado', 'AFASTADO', 'DESLIGADO'].includes(status)) {
    erros.push('status deve ser Afastado ou Desligado.');
  }
  if (erros.length > 0) {
    throw new BadRequestException(erros);
  }
  return {
    status: status as AfastarColaboradorDto['status'],
    motivo,
  };
}

@Injectable()
export class ColaboradorValidationPipe
  implements PipeTransform<unknown, ColaboradorDto>
{
  constructor(private readonly atualizacao = false) {}

  transform(valor: unknown): ColaboradorDto {
    return validarColaborador(valor, this.atualizacao);
  }
}

@Injectable()
export class AfastarColaboradorValidationPipe
  implements PipeTransform<unknown, AfastarColaboradorDto>
{
  transform(valor: unknown): AfastarColaboradorDto {
    return validarAfastamento(valor);
  }
}
