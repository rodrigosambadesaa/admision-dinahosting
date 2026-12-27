import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface QaItem {
  question: string;
  answer?: string;
  bullets?: { term: string; description: string }[];
}

@Component({
  selector: 'app-technical-test',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './technical-test.component.html',
  styleUrl: './technical-test.component.scss'
})
export class TechnicalTestComponent {
  readonly qaItems: QaItem[] = [
    {
      question: '¿Cuál fue el primer lenguaje de programación que empleaste?',
      answer: 'El primer lenguaje de programación que empleé fue C.'
    },
    {
      question: '¿Cuál es tu principal lenguaje de programación actualmente?',
      answer: 'Actualmente mi principal lenguaje de programación es Java.'
    },
    {
      question: '¿Cuál es la diferencia entre un package.json y composer.json?',
      bullets: [
        {
          term: 'package.json',
          description: 'Administra las dependencias de Node y almacena metadatos relevantes del proyecto para NPM.'
        },
        {
          term: 'composer.json',
          description: 'Es el archivo con el que Composer administra las dependencias de PHP.'
        }
      ]
    },
    {
      question:
        '¿Qué es /(<script(\\s|\\S)*?<\\/script>)|(<style(\\s|\\S)*?<\\/style>)|(<!--(\\s|\\S)*?-->)|(<\\/?(\\s|\\S)*?>)/gi?',
      answer: 'Es una expresión regular o regex.'
    },
    {
      question: "¿Para qué sirve la orden 'docker-compose up'?",
      answer: 'Sirve para compilar, (re)crear, iniciar, y añadir contenedores a un servicio.'
    },
    {
      question: '¿Qué es el patrón MVC?',
      answer:
        'El patrón MVC (Modelo-Vista-Controlador) se define como un patrón de arquitectura de software que, mediante la utilización de sus tres elementos (modelo, vista y controlador), separa la lógica de negocio de la lógica de presentación.'
    },
    {
      question: '¿Indica algún Framework MVC y qué aporta en el desarrollo de un proyecto?',
      answer:
        'Un ejemplo de Framework MVC es Kendo, utilizado para desarrollo web y móvil. Aporta componentes para UI web, UI mobile y visualización de datos, lo que acelera la construcción de interfaces y reduce trabajo repetitivo.'
    },
    {
      question: '¿Qué es un ORM?',
      answer:
        'Es una práctica de desarrollo que transforma datos entre un lenguaje orientado a objetos y una base de datos relacional.'
    },
    {
      question: '¿Indica algún ORM y qué aporta en el desarrollo de un proyecto?',
      answer:
        'Un ejemplo de ORM es ActiveJDBC. Aporta una forma más simple de interactuar con la base de datos y reduce la complejidad del acceso a persistencia.'
    },
    {
      question: '¿Qué es el patrón MVVM?',
      answer:
        'Es un patrón de arquitectura cuyo objetivo es desacoplar al máximo la lógica de la aplicación de la interfaz de usuario mediante los elementos modelo, vista y view model.'
    },
    {
      question: '¿Indica algún Framework MVVM y qué aporta en el desarrollo de un proyecto?',
      answer:
        'Un ejemplo de Framework MVVM es MvvmCross. Sus aportaciones principales son su potencia y su comunidad activa, lo que facilita evolución y soporte.'
    },
    {
      question: "¿Para qué sirve la orden 'git stash'?",
      answer:
        'git stash aparta temporalmente los cambios desde el último commit y deja limpio el directorio de trabajo para poder cambiar de contexto y recuperarlos más adelante.'
    }
  ];

  readonly reviewCode = `public function indexAction(Application $app, Request $request)
{
    if ($app->getConfig('maintenance')
        && !in_array($request->getClientIp(),
            $app->getConfig('excludeIpsFromMaintenance'))) {
        return $app['twig']->render(
            '@MainLayouts/maintenance.html.twig',
            ['endDate' => $app->getConfig('maintenanceEndDate')]
        );
    }
    try {
        $databaseUser = $app->getDatabaseUser();
        $user = new User($databaseUser);
        if (!$databaseUser->getProfile()->isInitialized()) {
            $preferences = $this->getApp()->getEm()
                ->getRepository('\\\\CS\\\\Entity\\\\OcPreferences')
                ->findOneBy(['userid' => $databaseUser->getUid(),
                    'configkey' => 'lang', 'appid' => 'core']);
            if (null != $preferences) {
                $form = $user->getInitForm(
                    $databaseUser->getProfile()->getDisplayname(),
                    $preferences->getConfigvalue());
            }
        }
        return $app['twig']->render('@MainLayouts/init.html.twig',
            ['form' => $form->createView()]);
    } catch (\\\\Exception $e) {
        throw $e;
    }
}`;

  readonly codeIssues: string[] = [
    'El catch es redundante porque solo vuelve a lanzar la misma excepción sin aportar contexto ni tratamiento adicional.',
    'throw $e; añade ruido y es peor que dejar que la excepción burbujee sin capturarla.',
    '$form puede quedar sin inicializar si el perfil ya está inicializado o si findOneBy(...) devuelve null, y aun así después se usa en $form->createView().',
    'getProfile() se invoca varias veces sin comprobar antes si devuelve null, por lo que podría romper al llamar a isInitialized() o getDisplayname().',
    'La acción mezcla dos formas de acceder a dependencias, usando a la vez $app y $this->getApp(), lo que introduce inconsistencia y mayor acoplamiento.',
    'Se hace una consulta a persistencia directamente desde la acción, mezclando lógica de controlador con acceso a datos y dificultando pruebas y mantenimiento.',
    'El if (null != $preferences) $form = ... sin llaves reduce claridad y facilita errores en futuras modificaciones.',
    'in_array(...) se usa sin comparación estricta, lo que no es ideal.',
    'Se asume que excludeIpsFromMaintenance siempre devuelve un array válido; si no lo hace, in_array(...) puede fallar.'
  ];
}
