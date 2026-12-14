package com.ecomarket.backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.ecomarket.backend.dto.BoletaDtos.BoletaRequest;
import com.ecomarket.backend.dto.BoletaDtos.BoletaResponse;
import com.ecomarket.backend.dto.BoletaDtos.ItemCompraRequest;
import com.ecomarket.backend.exception.RecursoNoEncontradoException;
import com.ecomarket.backend.exception.ReglaNegocioException;
import com.ecomarket.backend.exception.StockInsuficienteException;
import com.ecomarket.backend.model.Boleta;
import com.ecomarket.backend.model.DetalleBoleta;
import com.ecomarket.backend.model.EstadoBoleta;
import com.ecomarket.backend.model.Producto;
import com.ecomarket.backend.model.Usuario;
import com.ecomarket.backend.repository.BoletaRepository;
import com.ecomarket.backend.repository.ProductoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BoletaService {

    static final Map<String, BigDecimal> CUPONES = Map.of("ECO10", new BigDecimal("0.10"));
    static final BigDecimal COSTO_ENVIO = new BigDecimal("2990.00");

    private final BoletaRepository boletaRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioService usuarioService;

    public BoletaResponse crear(String usuarioId, BoletaRequest request) {
        Usuario cliente = usuarioService.buscar(usuarioId);
        Map<String, Integer> cantidades = agruparItems(request.items());
        String cupon = normalizarCupon(request.cupon());

        List<Producto> productos = new ArrayList<>();
        List<DetalleBoleta> detalles = new ArrayList<>();
        BigDecimal subtotal = new BigDecimal("0.00");
        for (Map.Entry<String, Integer> item : cantidades.entrySet()) {
            Producto producto = productoRepository.findById(item.getKey())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Producto", item.getKey()));
            int cantidad = item.getValue();
            if (producto.getStock() < cantidad) {
                throw new StockInsuficienteException(producto.getNombre(), producto.getStock(), cantidad);
            }
            BigDecimal subtotalLinea = producto.getPrecio().multiply(BigDecimal.valueOf(cantidad))
                    .setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(subtotalLinea);
            productos.add(producto);
            detalles.add(DetalleBoleta.builder()
                    .productoId(producto.getId())
                    .nombreProducto(producto.getNombre())
                    .precioUnitario(producto.getPrecio())
                    .cantidad(cantidad)
                    .subtotal(subtotalLinea)
                    .build());
        }

        BigDecimal descuento = calcularDescuento(subtotal, cupon);
        BigDecimal total = subtotal.subtract(descuento).add(COSTO_ENVIO);

        for (Producto producto : productos) {
            producto.setStock(producto.getStock() - cantidades.get(producto.getId()));
        }
        productoRepository.saveAll(productos);

        String direccionEnvio = request.direccionEnvio();
        if (direccionEnvio == null || direccionEnvio.isBlank()) {
            direccionEnvio = cliente != null ? cliente.getDireccion() : null;
        } else {
            direccionEnvio = direccionEnvio.trim();
        }

        Boleta boleta = Boleta.builder()
                .numero(siguienteNumero())
                .fecha(Instant.now())
                .usuarioId(usuarioId)
                .direccionEnvio(direccionEnvio)
                .subtotal(subtotal)
                .descuento(descuento)
                .cupon(cupon)
                .envio(COSTO_ENVIO)
                .total(total)
                .estado(EstadoBoleta.PAGADA)
                .detalles(detalles)
                .build();
        return BoletaResponse.de(boletaRepository.save(boleta), cliente);
    }

    public List<BoletaResponse> listar() {
        List<Boleta> boletas = boletaRepository.findAll(Sort.by(Sort.Direction.DESC, "numero"));
        Map<String, Usuario> clientes = usuarioService
                .buscarPorIds(boletas.stream().map(Boleta::getUsuarioId).collect(Collectors.toSet()));
        return boletas.stream().map(b -> BoletaResponse.de(b, clientes.get(b.getUsuarioId()))).toList();
    }

    public BoletaResponse obtener(String id) {
        Boleta boleta = boletaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Boleta", id));
        Usuario cliente = usuarioService.buscarPorIds(List.of(boleta.getUsuarioId())).get(boleta.getUsuarioId());
        return BoletaResponse.de(boleta, cliente);
    }

    public List<BoletaResponse> listarPorUsuario(String usuarioId) {
        Usuario cliente = usuarioService.buscar(usuarioId);
        return boletaRepository.findByUsuarioIdOrderByFechaDesc(usuarioId).stream()
                .map(b -> BoletaResponse.de(b, cliente)).toList();
    }

    static BigDecimal calcularDescuento(BigDecimal subtotal, String cupon) {
        return cupon == null
                ? new BigDecimal("0.00")
                : subtotal.multiply(CUPONES.get(cupon)).setScale(2, RoundingMode.HALF_UP);
    }

    private Map<String, Integer> agruparItems(List<ItemCompraRequest> items) {
        if (items == null || items.isEmpty()) {
            throw new ReglaNegocioException("El carrito está vacío");
        }
        Map<String, Integer> cantidades = new LinkedHashMap<>();
        for (ItemCompraRequest item : items) {
            cantidades.merge(item.productoId(), item.cantidad(), Integer::sum);
        }
        return cantidades;
    }

    private String normalizarCupon(String cupon) {
        if (cupon == null || cupon.isBlank()) {
            return null;
        }
        String codigo = cupon.trim().toUpperCase();
        if (!CUPONES.containsKey(codigo)) {
            throw new ReglaNegocioException("El cupón '" + codigo + "' no es válido");
        }
        return codigo;
    }

    private long siguienteNumero() {
        return boletaRepository.findTopByOrderByNumeroDesc().map(b -> b.getNumero() + 1).orElse(1L);
    }
}
