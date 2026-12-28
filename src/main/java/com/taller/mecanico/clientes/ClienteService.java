package com.taller.mecanico.clientes;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public ClienteService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    public List<Cliente> listarClientes() {
        return clienteRepository.buscarTodos();

    }

    public void registrarCliente(Cliente cliente) {

        clienteRepository.guardar(cliente);

    }

    public Cliente buscarClientePorId(Long id) {

        return clienteRepository.buscarPorId(id);

    }

    public boolean actualizarCliente(Long id, Cliente cliente) {

        return clienteRepository.actualizar(id, cliente);
    }

    public boolean eliminarCliente(Long id) {
        return clienteRepository.eliminar(id);

    }


}
