package com.taller.mecanico.clientes;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteService clienteService;


    public ClienteController(ClienteService clienteService) {

        this.clienteService = clienteService;
    }

    @GetMapping
    public List<Cliente> listarClientes() {
        return clienteService.listarClientes();
    }

    @PostMapping
    public void registrarCliente(@Valid @RequestBody Cliente cliente) {
        clienteService.registrarCliente(cliente);


    }

    @GetMapping("/{id}")
    public Cliente buscarClientePorId(@PathVariable Long id) {

        Cliente cliente = clienteService.buscarClientePorId(id);

        if (cliente == null) {

            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente no encontrado");

        }
        return cliente;
    }

    @PutMapping("/{id}")
    public void actualizarCliente(@PathVariable Long id, @Valid @RequestBody Cliente cliente) {

        boolean actualizado = clienteService.actualizarCliente(id, cliente);

        if (!actualizado) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente no encontrado");


        }

    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminarCliente(@PathVariable long id) {
        boolean eliminado = clienteService.eliminarCliente(id);

        if (!eliminado) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cliente no encontrado");

        }
    }


}
