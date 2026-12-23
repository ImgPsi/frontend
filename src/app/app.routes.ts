import { Routes } from '@angular/router';
import { pacienteGuard, psicologaGuard } from './data/guards';
import { Home } from './pages/home/home';
import { Entrar } from './pages/auth/entrar';
import { Cadastro } from './pages/auth/cadastro';
import { Convite } from './pages/auth/convite';
import { VerificarEmail } from './pages/auth/verificar-email';
import { AcessoPaciente } from './pages/auth/acesso-paciente';
import { Blog } from './pages/blog/blog';
import { BlogPost } from './pages/blog/blog-post';
import { PsiLayout } from './pages/psi/psi-layout';
import { Painel } from './pages/psi/painel';
import { Agenda } from './pages/psi/agenda';
import { SessaoProntuario } from './pages/psi/sessao';
import { Pacientes } from './pages/psi/pacientes';
import { NovoPacientePage } from './pages/psi/novo-paciente';
import { PacienteDetalhe } from './pages/psi/paciente-detalhe';
import { Fiscal } from './pages/psi/fiscal';
import { MeuSite } from './pages/psi/meu-site';
import { Config } from './pages/psi/config';
import { DocumentoFiscal } from './shared/documento-fiscal';
import { PacLayout } from './pages/pac/pac-layout';
import { InicioPaciente } from './pages/pac/inicio';
import { Agendar } from './pages/pac/agendar';
import { Pagar } from './pages/pac/pagar';
import { Recibos } from './pages/pac/recibos';
import { Sala } from './pages/pac/sala';

export const routes: Routes = [
  { path: '', component: Home, title: 'ImgPsi' },
  { path: 'entrar', component: Entrar, title: 'Entrar — ImgPsi' },
  { path: 'cadastro', component: Cadastro, title: 'Criar conta — ImgPsi' },
  { path: 'convite/:codigo', component: Convite, title: 'Convite — ImgPsi' },
  { path: 'verificar-email/:uid/:token', component: VerificarEmail, title: 'Confirmar e-mail — ImgPsi' },
  { path: 'site/:slug', component: Blog, title: 'Blog' },
  { path: 'site/:slug/acesso', component: AcessoPaciente, title: 'Acesso do paciente' },
  { path: 'site/:slug/post/:postId', component: BlogPost, title: 'Blog' },
  {
    path: 'psicologa',
    component: PsiLayout,
    canActivate: [psicologaGuard],
    children: [
      { path: '', component: Painel, title: 'Painel — ImgPsi' },
      { path: 'agenda', component: Agenda, title: 'Agenda — ImgPsi' },
      { path: 'sessoes/:id', component: SessaoProntuario, title: 'Prontuário — ImgPsi' },
      { path: 'pacientes', component: Pacientes, title: 'Pacientes — ImgPsi' },
      { path: 'pacientes/novo', component: NovoPacientePage, title: 'Novo paciente — ImgPsi' },
      { path: 'pacientes/:id', component: PacienteDetalhe, title: 'Paciente — ImgPsi' },
      { path: 'fiscal', component: Fiscal, title: 'Fiscal — ImgPsi' },
      { path: 'fiscal/:id', component: DocumentoFiscal, title: 'Documento fiscal — ImgPsi' },
      { path: 'meu-site', component: MeuSite, title: 'Meu site — ImgPsi' },
      { path: 'config', component: Config, title: 'Configurações — ImgPsi' },
    ],
  },
  {
    path: 'paciente',
    component: PacLayout,
    canActivate: [pacienteGuard],
    children: [
      { path: '', component: InicioPaciente, title: 'Início — ImgPsi' },
      { path: 'agendar', component: Agendar, title: 'Agendar — ImgPsi' },
      { path: 'pagar', component: Pagar, title: 'Pagamento — ImgPsi' },
      { path: 'pagar/:id', component: Pagar, title: 'Pagamento — ImgPsi' },
      { path: 'recibos', component: Recibos, title: 'Recibos — ImgPsi' },
      { path: 'recibos/:id', component: DocumentoFiscal, title: 'Documento fiscal — ImgPsi' },
      { path: 'sala/:id', component: Sala, title: 'Sala — ImgPsi' },
    ],
  },
  { path: '**', redirectTo: '' },
];
