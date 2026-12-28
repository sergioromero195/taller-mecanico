package com.taller.mecanico.usuarios;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public void registrar(@Valid @RequestBody RegistroRequest request) {
        usuarioService.registrar(
                request.getNombreUsuario(),
                request.getEmail(),
                request.getPassword()
        );
    }

    @GetMapping("/me")
    public Map<String, Object> usuarioActual(Authentication authentication) {
        boolean admin = authentication.getAuthorities().stream()
                .anyMatch(autoridad -> autoridad.getAuthority().equals("ROLE_ADMIN"));

        return Map.of(
                "email", authentication.getName(),
                "admin", admin
        );
    }
}