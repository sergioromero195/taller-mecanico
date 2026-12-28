package com.taller.mecanico.usuarios;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }


    public void registrar(String nombreUsuario, String email, String passwordPlano) {

        if (usuarioRepository.buscarPorEmail(email) != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El email ya está registrado");
        }

        if (usuarioRepository.buscarPorNombreUsuario(nombreUsuario) != null) {

            throw new ResponseStatusException(HttpStatus.CONFLICT, "El nombre de usuario ya está en uso");
        }

        String hash = passwordEncoder.encode(passwordPlano);

        Usuario nuevo = new Usuario(
                null,
                nombreUsuario,
                email,
                hash,
                Rol.EMPLEADO,
                true,
                LocalDateTime.now()
        );

        usuarioRepository.guardar(nuevo);
    }
}
