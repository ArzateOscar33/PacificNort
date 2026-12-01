<?php
/** Endpoint experimental MF.04.RT.3 R1. No modifica sesiones, operaciones ni esquema. */
class Sincronizacion_mf extends Controller
{
    public function __construct()
    {
        // Evitar abrir conexion antes de autenticar. El modelo conecta bajo demanda.
        parent::__construct();
    }

    public function index(): void
    {
        $this->estado();
    }

    public function estado(): void
    {
        $inicio = hrtime(true);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: private, no-store, max-age=0');
        header('Pragma: no-cache');
        header('X-Content-Type-Options: nosniff');
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
            header('Allow: GET');
            $this->responder(405, ['status' => 'error', 'msg' => 'Metodo no permitido.']);
            return;
        }
        // Igual alcance de roles que Operaciones MF. No renovar last_activity por polling.
        if (session_status() === PHP_SESSION_NONE && !session_start()) {
            $this->responder(503, ['status' => 'error', 'msg' => 'Sesion no disponible.']);
            return;
        }
        $id = (int)($_SESSION['id_usuario'] ?? 0);
        $rol = (int)($_SESSION['rol_usuario'] ?? 0);
        $token = $_SESSION['session_token'] ?? '';
        $nombre = $_SESSION['nombre_usuario'] ?? '';
        // No retener el lock de PHP mientras se consulta MySQL.
        if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
        if ($id <= 0 || empty($nombre) || !is_string($token) || $token === '') {
            $this->responder(401, ['status' => 'error', 'msg' => 'Sesion requerida.']);
            return;
        }
        if (!in_array($rol, [1, 11, 2], true)) {
            $this->responder(403, ['status' => 'error', 'msg' => 'Acceso no autorizado.']);
            return;
        }
        try {
            if (!$this->model->sesionVigente($id, $token)) {
                $this->responder(401, ['status' => 'error', 'msg' => 'Sesion no vigente.']);
                return;
            }
            $datos = $this->model->firmaPrincipal();
            $this->responder(200, array_merge([
                'status' => 'success', 'version' => 'MF.04.RT.3-R1',
                'alcance' => 'operaciones_mf_principales',
            ], $datos, ['servidor_ms' => round((hrtime(true) - $inicio) / 1000000, 3)]));
        } catch (Throwable $e) {
            error_log('[MF.04.RT.3] ' . $e->getMessage());
            $this->responder(503, ['status' => 'error', 'msg' => 'No se pudo consultar la firma.']);
        }
    }

    private function responder(int $code, array $data): void
    {
        http_response_code($code);
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    }
}
