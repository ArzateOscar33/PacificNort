<?php // OPP.02.2 R1: reutilizar el perfil ligero de la plantilla administrativa.
$pnMFCompactAssets = true;
// OPP.05.3.1: Feather no bloquea el parser en este modulo.
$pnOPPDeferFeather = true;
// OPP.05.3.2: prioridad del logo y reserva de espacio en la plantilla.
$pnOPPStablePaint = true;
include 'Views/Template/admin_header.php'; ?>

<!-- OPP.03.1 R1: navegación local; se conservan las pestañas Bootstrap. -->
<link rel="stylesheet" href="<?= BASE_URL ?>Assets/Css/ModulosAdmin/opp-responsive-nav.css?v=opp031r3">
<link rel="stylesheet" href="<?= BASE_URL ?>Assets/Css/ModulosAdmin/opp-responsive-filters.css?v=opp032r1">
<link rel="stylesheet" href="<?= BASE_URL ?>Assets/Css/ModulosAdmin/opp-column-selector.css?v=opp033r1">
<link rel="stylesheet" href="<?= BASE_URL ?>Assets/Css/ModulosAdmin/opp-table-layout.css?v=opp034r1">
<link rel="stylesheet" href="<?= BASE_URL ?>Assets/Css/ModulosAdmin/opp-responsive-modals.css?v=opp035r2">
<link rel="stylesheet" href="<?= BASE_URL ?>Assets/Css/ModulosAdmin/opp-responsive-media.css?v=opp036r1">
<link rel="stylesheet" href="<?= BASE_URL ?>Assets/Css/ModulosAdmin/opp-accessibility.css?v=opp037r1">
<script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/operaciones_por_partida/opp-accessibility.js?v=opp037r1" defer></script>
<link rel="stylesheet" href="<?= BASE_URL ?>Assets/Css/ModulosAdmin/opp-visual-consistency.css?v=opp038r1">
<div class="container mt-4 col-md-12" id="opp-module-root">

  <div id="opp-module-nav">
    <div id="opp-mobile-nav" hidden>
      <label for="opp-section-select" class="form-label">Sección del módulo</label>
      <select id="opp-section-select" class="form-select"></select>
    </div>
    <ul class="nav nav-tabs" id="operacionTabs" role="tablist" aria-label="Secciones de Operaciones por Partida">

    <li class="nav-item" role="presentation">
      <a class="nav-link active"
        id="crear_operaciones-tab"
        data-bs-toggle="tab"
        data-bs-target="#crear_operaciones"
        type="button"
        role="tab"
        aria-controls="crear_operaciones"
        aria-selected="true">
        <i data-feather="navigation"></i> Operación Por Partida
      </a>
    </li>



    <li class="nav-item" role="presentation">
      <a class="nav-link"
        id="registrar-envio-tab"
        data-bs-toggle="tab"
        data-bs-target="#registrar-envio"
        type="button"
        role="tab"
        aria-controls="registrar-envio"
        aria-selected="false">
        <i data-feather="send"></i> Registrar Envio
      </a>
    </li>



    <li class="nav-item" role="presentation">
      <a class="nav-link"
        id="eventos-tab"
        data-bs-toggle="tab"
        data-bs-target="#eventos"
        type="button"
        role="tab"
        aria-controls="eventos"
        aria-selected="false">
        <i data-feather="calendar"></i> Eventos
      </a>
    </li>

    <li class="nav-item" role="presentation">
      <a class="nav-link"
        id="documentos-tab"
        data-bs-toggle="tab"
        data-bs-target="#documentos"
        type="button"
        role="tab"
        aria-controls="documentos"
        aria-selected="false">
        <i data-feather="file-plus"></i> Documentos
      </a>
    </li>

  </ul>
  </div>

  <!-- OPP.02.3 R1: ciclo de vida de las consultas por pestana. -->
  <script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/operaciones_por_partida/opp-tab-lifecycle.js?v=opp023r1"></script>

  <!-- OPP.02.7: control de solicitudes GET por canal. -->
  <script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/operaciones_por_partida/opp-request-latest.js?v=opp027r1"></script>

  <div class="tab-content pt-3" id="operacionTabsContent">

    <div class="tab-pane fade show active"
      id="crear_operaciones"
      role="tabpanel"
      aria-labelledby="crear_operaciones-tab">
      <?php include 'tabs/operaciones_partida.php'; ?>
    </div>



    <div class="tab-pane fade"
      id="registrar-envio"
      role="tabpanel"
      aria-labelledby="registrar-envio-tab">
      <?php // OPP.02.4: conservar la cascada CSS original sin renderizar el formulario.
      $pnOPPEnviosSoloEstilos = true;
      include 'tabs/envios.php';
      unset($pnOPPEnviosSoloEstilos); ?>
      <div data-opp-envios-status role="status"></div>
      <div data-opp-envios-content hidden inert></div>
    </div>


    <div class="tab-pane fade"
      id="eventos"
      role="tabpanel"
      aria-labelledby="eventos-tab">
      <?php // OPP.02.5: conservar la cascada CSS de Eventos.
      $pnOPPEventosSoloEstilos = true;
      include 'tabs/eventos.php';
      unset($pnOPPEventosSoloEstilos); ?>
      <div data-opp-eventos-status role="status"></div>
      <div data-opp-eventos-content hidden inert></div>
    </div>

    <div class="tab-pane fade"
      id="documentos"
      role="tabpanel"
      aria-labelledby="documentos-tab">
      <?php // OPP.02.6: mantener la cascada CSS de Documentos.
      $pnOPPDocumentosSoloEstilos = true;
      include 'tabs/documentos.php';
      unset($pnOPPDocumentosSoloEstilos); ?>
      <div data-opp-documentos-status role="status"></div>
      <div data-opp-documentos-content hidden inert></div>
    </div>

  </div>
</div>


<!-- OPP.02.1: Excel y PDF se cargan al solicitar una exportación. -->
<script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/exportarTablas.js"></script>
<script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/operaciones_por_partida/opp-export-loader.js?v=opp021"></script>

<?php include 'Views/Template/admin_footer.php'; ?>
<script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/operaciones_por_partida/opp-panel-loader.js?v=opp041r1"></script>
<script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/operaciones_por_partida/opp-responsive-nav.js?v=opp031r2"></script>
<script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/operaciones_por_partida/opp-responsive-filters.js?v=opp032r1"></script>
<script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/operaciones_por_partida/opp-column-selector.js?v=opp033r1"></script>
<script src="<?= BASE_URL ?>Assets/Js/ModulosAdmin/operaciones_por_partida/opp-table-layout.js?v=opp034r1"></script>