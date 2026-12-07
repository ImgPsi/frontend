import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Blog } from './pages/blog/blog';
import { BlogPost } from './pages/blog/blog-post';
import { PsiLayout } from './pages/psi/psi-layout';
import { Painel } from './pages/psi/painel';
import { Agenda } from './pages/psi/agenda';
import { Pacientes } from './pages/psi/pacientes';
import { Prontuario } from './pages/psi/prontuario';
import { Fiscal } from './pages/psi/fiscal';
import { MeuSite } from './pages/psi/meu-site';
import { PacLayout } from './pages/pac/pac-layout';
import { InicioPaciente } from './pages/pac/inicio';
import { Agendar } from './pages/pac/agendar';
import { Pagar } from './pages/pac/pagar';
import { Recibos } from './pages/pac/recibos';
import { Sala } from './pages/pac/sala';

export const routes: Routes = [
  { path: '', component: Home, title: 'ImgPsi — MVP' },
  { path: 'site/:slug', component: Blog, title: 'Blog' },
  { path: 'site/:slug/post/:postId', component: BlogPost, title: 'Blog' },
  {
    path: 'psicologa',
    component: PsiLayout,
    children: [
      { path: '', component: Painel, title: 'Painel — ImgPsi' },
      { path: 'agenda', component: Agenda, title: 'Agenda — ImgPsi' },
      { path: 'pacientes', component: Pacientes, title: 'Pacientes — ImgPsi' },
      { path: 'pacientes/:id', component: Prontuario, title: 'Prontuário — ImgPsi' },
      { path: 'fiscal', component: Fiscal, title: 'Fiscal — ImgPsi' },
      { path: 'meu-site', component: MeuSite, title: 'Meu site — ImgPsi' },
    ],
  },
  {
    path: 'paciente',
    component: PacLayout,
    children: [
      { path: '', component: InicioPaciente, title: 'Início — ImgPsi' },
      { path: 'agendar', component: Agendar, title: 'Agendar — ImgPsi' },
      { path: 'pagar', component: Pagar, title: 'Pagamento — ImgPsi' },
      { path: 'pagar/:id', component: Pagar, title: 'Pagamento — ImgPsi' },
      { path: 'recibos', component: Recibos, title: 'Recibos — ImgPsi' },
      { path: 'sala/:id', component: Sala, title: 'Sala — ImgPsi' },
    ],
  },
  { path: '**', redirectTo: '' },
];
