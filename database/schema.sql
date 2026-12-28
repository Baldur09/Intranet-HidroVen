-- phpMyAdmin SQL Dump
CREATE DATABASE IF NOT EXISTS `intranet_hidroven`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
USE `intranet_hidroven`;

-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 28-12-2026 a las 19:01:58
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `intranet_hidroven`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `carrusel`
--

CREATE TABLE `carrusel` (
  `Id` int(11) NOT NULL,
  `titulo` varchar(150) NOT NULL,
  `ubicacion` varchar(150) NOT NULL,
  `imagen` varchar(500) NOT NULL,
  `imagen_public_id` varchar(255) DEFAULT NULL,
  `estado` enum('Activo','Inactivo') NOT NULL DEFAULT 'Activo',
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `carrusel`
--

INSERT INTO `carrusel` (`Id`, `titulo`, `ubicacion`, `imagen`, `imagen_public_id`, `estado`, `creado_en`) VALUES
(1, 'Embalse Los Quediches', 'ESTADO LARA • SISTEMA HIDRÁULICO OCCIDENTE', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433659/intranet_hidroven/carrusel/xkja82jqiewzb654m4m2.jpg', 'intranet_hidroven/carrusel/xkja82jqiewzb654m4m2', 'Activo', '2026-11-24 13:02:11'),
(2, 'Embalse la mariposa', 'ESTADO LARA', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433662/intranet_hidroven/carrusel/o1uunql6qpednupup5mg.jpg', 'intranet_hidroven/carrusel/o1uunql6qpednupup5mg', 'Activo', '2026-11-24 14:13:29'),
(3, 'Embalse nuevo', 'Barquisimeto', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433664/intranet_hidroven/carrusel/mkd5vqp0yaxuxwopjmvl.jpg', 'intranet_hidroven/carrusel/mkd5vqp0yaxuxwopjmvl', 'Activo', '2026-11-27 13:23:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `departamentos`
--

CREATE TABLE `departamentos` (
  `Id` int(11) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `extension` varchar(20) DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo',
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `departamentos`
--

INSERT INTO `departamentos` (`Id`, `nombre`, `extension`, `estado`, `creado_en`) VALUES
(1, 'Gerencia Telematica', '1666', 'Activo', '2026-12-17 20:19:01'),
(2, 'Talento Humano', '256', 'Activo', '2026-12-21 15:58:05');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `enlaces`
--

CREATE TABLE `enlaces` (
  `Id` int(11) NOT NULL,
  `titulo` varchar(100) NOT NULL,
  `url` varchar(255) NOT NULL,
  `logo` varchar(500) NOT NULL,
  `logo_public_id` varchar(255) DEFAULT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo',
  `id_subdivision` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `enlaces`
--

INSERT INTO `enlaces` (`Id`, `titulo`, `url`, `logo`, `logo_public_id`, `estado`, `id_subdivision`) VALUES
(1, 'Banco Venezuela', 'https://www.bancodevenezuela.com/index.html', 'https://www.google.com/s2/favicons?domain=www.bancodevenezuela.com&sz=128', NULL, 'Activo', 1),
(2, 'Banesco', 'https://www.banesco.com/', 'https://www.google.com/s2/favicons?domain=www.banesco.com&sz=128', NULL, 'Activo', 1),
(3, 'Binance', 'https://accounts.binance.bh/en-BH/register?ref=J9K4M82P1Q&registerChannel=&return_to=aHR0cHM6Ly93d3cuYmluYW5jZS5iaC9lbi1CSC92aXAtaW5zdGl0dXRpb25hbC1zZXJ2aWNlcz9yZWY9WkhIRlNZSU0%3D&gad_source=1&gad_campaignid=23017275288&gbraid=0AAAAA9v5JYpVRnV49oqYFUwmBYI', 'https://www.google.com/s2/favicons?domain=binance.bh&sz=128', NULL, 'Activo', 2),
(4, 'Provincial', 'https://www.provincial.com/personas.html', 'https://www.google.com/s2/favicons?domain=provincial.com&sz=128', NULL, 'Activo', 1),
(5, 'Zinli', 'https://www.zinli.com/', 'https://www.google.com/s2/favicons?domain=zinli.com&sz=128', NULL, 'Activo', 2),
(6, 'Kontigo', 'https://www.kontigo.com/', 'https://www.google.com/s2/favicons?domain=kontigo.com&sz=128', NULL, 'Activo', 2),
(7, 'Mercantil', 'https://www.mercantilbanco.com/personas', 'https://www.google.com/s2/favicons?domain=mercantilbanco.com&sz=128', NULL, 'Activo', 1),
(8, 'Venezolano de credito', 'https://www.venezolano.com/', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433649/intranet_hidroven/logos/bancos/dw5dl2yexmpimgvuzfji.jpg', 'intranet_hidroven/logos/bancos/dw5dl2yexmpimgvuzfji', 'Activo', 1),
(9, 'Patria', 'https://www.patria.org.ve/', 'https://www.google.com/s2/favicons?domain=patria.org.ve&sz=128', NULL, 'Activo', 3),
(10, 'Seniat', 'https://seniatenlinea.seniat.gob.ve/', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433651/intranet_hidroven/logos/organismos/ww8lt1ch4j7wrvgjj5gs.jpg', 'intranet_hidroven/logos/organismos/ww8lt1ch4j7wrvgjj5gs', 'Activo', 3),
(11, 'MPPE Educacion', 'https://www.mppe.gob.ve', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433652/intranet_hidroven/logos/organismos/iaxamfhrjehjxgkl3l4f.jpg', 'intranet_hidroven/logos/organismos/iaxamfhrjehjxgkl3l4f', 'Activo', 3),
(12, 'IVSS Seguro Social', 'https://www.ivss.gov.ve/', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433653/intranet_hidroven/logos/organismos/dpcsbehsxua5jv0xk1tv.jpg', 'intranet_hidroven/logos/organismos/dpcsbehsxua5jv0xk1tv', 'Activo', 3),
(14, 'Bancaribe', 'https://www.bancaribe.com.ve/', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433650/intranet_hidroven/logos/bancos/dlssek7qk1arlhk36me5.jpg', 'intranet_hidroven/logos/bancos/dlssek7qk1arlhk36me5', 'Activo', 1),
(15, 'Banco Panama', 'https://www.baccredomatic.com/', 'https://unavatar.io/baccredomatic.com?fallback=https%3A%2F%2Fwww.google.com%2Fs2%2Ffavicons%3Fdomain%3Dbaccredomatic.com%26sz%3D128', NULL, 'Activo', 7),
(16, 'Bancos', 'https:///bancos', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433654/intranet_hidroven/logos/apps/suwuil5avfhxkotufom7.png', 'intranet_hidroven/logos/apps/suwuil5avfhxkotufom7', 'Inactivo', 4),
(17, 'Bancos', '/bancos', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797433656/intranet_hidroven/logos/apps/yulwtmlhwwkholconlyn.png', 'intranet_hidroven/logos/apps/yulwtmlhwwkholconlyn', 'Activo', 4),
(18, 'UCLA', 'http://www.ucla.edu.ve/', 'https://unavatar.io/ucla.edu.ve?fallback=https%3A%2F%2Fwww.google.com%2Fs2%2Ffavicons%3Fdomain%3Ducla.edu.ve%26sz%3D128', NULL, 'Activo', 8),
(19, 'ejemplo', 'https://ejemplo', 'https://res.cloudinary.com/tykhsch7/image/upload/v1797428549/intranet_hidroven/logos/bancos/utru9hlgmjlceokw04kl.png', 'intranet_hidroven/logos/bancos/utru9hlgmjlceokw04kl', 'Activo', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `gerencia`
--

CREATE TABLE `gerencia` (
  `Id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `gerencia`
--

INSERT INTO `gerencia` (`Id`, `nombre`, `estado`) VALUES
(1, 'Gerencia Operativa', 'Activo'),
(2, 'Gerencia Telematica', 'Activo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `info_usuario`
--

CREATE TABLE `info_usuario` (
  `Id` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `nombres` varchar(100) NOT NULL,
  `apellidos` varchar(100) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `id_gerencia` int(11) NOT NULL,
  `id_departamento` int(11) DEFAULT NULL,
  `Id_rol` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `info_usuario`
--

INSERT INTO `info_usuario` (`Id`, `id_usuario`, `nombres`, `apellidos`, `telefono`, `id_gerencia`, `id_departamento`, `Id_rol`) VALUES
(1, 1, 'miguel', 'perdomo', '04245387072', 2, NULL, 6),
(4, 11, 'juan', 'perez', '12365498', 1, NULL, 6),
(7, 14, 'Maria Alejandra', 'Castillo', '852764193', 1, NULL, 7),
(19, 27, 'prueba', 'prueba', '23232442', 2, NULL, 7),
(20, 28, 'Eukaris Margaret', 'Perez', '04261589227', 2, NULL, 6),
(21, 31, 'ejemplo', 'prueba', '462351792', 1, NULL, 7),
(22, 32, 'ejemplos', 'ejemplos', '99999999', 1, NULL, 7),
(23, 33, 'Andis', 'Lopez', '04129562531', 2, NULL, 6),
(24, 34, 'daniel', 'perez', '04245897236', 1, NULL, 7),
(25, 35, 'pruebas', '5', '04255896598', 1, NULL, 7),
(26, 36, 'pruebaqs', '6', '04263569865', 1, NULL, 7),
(27, 37, 'p7', 'p7', '78457895677', 1, NULL, 7),
(28, 38, 'Maria', 'Lopez', '04245994832', 2, NULL, 6),
(29, 39, 'Cesar', 'Castañeda', '04124519321', 2, NULL, 6),
(30, 40, 'Janet', 'Ochoa', '04145678552', 1, NULL, 6),
(31, 42, 'pruebas', '8', '04245987652', 1, NULL, 6),
(32, 43, 'Edwar', 'Medina', '04122503846', 2, NULL, 6),
(33, 44, 'prueba', 'empelado', '04245868996', 1, NULL, 7),
(34, 49, 'juan', 'asasa', '04245869356', 1, NULL, 6);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pantallas`
--

CREATE TABLE `pantallas` (
  `Id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `slug` varchar(60) NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `pantallas`
--

INSERT INTO `pantallas` (`Id`, `nombre`, `slug`, `estado`) VALUES
(1, 'Bancos', 'bancos', 'Activo'),
(2, 'Organismos Gubernamentales ', 'organismos', 'Activo'),
(3, 'Universidades', 'universidades', 'Activo'),
(4, 'Medios de Comunicación', 'medios', 'Activo'),
(5, 'Aplicaciones', 'apps', 'Activo'),
(6, 'Inicio', 'inicio', 'Activo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `recuperacion_password`
--

CREATE TABLE `recuperacion_password` (
  `id` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `correo_destino` varchar(150) NOT NULL,
  `es_correo_nuevo` tinyint(1) NOT NULL DEFAULT 0,
  `codigo_hash` varchar(255) NOT NULL,
  `intentos` int(11) NOT NULL DEFAULT 0,
  `expira_en` datetime NOT NULL,
  `verificado` tinyint(1) NOT NULL DEFAULT 0,
  `usado` tinyint(1) NOT NULL DEFAULT 0,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `recuperacion_password`
--

INSERT INTO `recuperacion_password` (`id`, `id_usuario`, `correo_destino`, `es_correo_nuevo`, `codigo_hash`, `intentos`, `expira_en`, `verificado`, `usado`, `creado_en`) VALUES
(1, 1, '123456@gmail.com', 0, '$2b$10$Mz64elpoJgY6lagYZhBv8enlBz6KRhGJTHS9nku7zCwMP2z3/fuCy', 0, '2026-11-25 09:19:52', 0, 1, '2026-11-25 13:09:52'),
(2, 1, 'miguelitoperdomo09@gmail.com', 0, '$2b$10$/nhSPI8PoKd0MIm2L8oEGOu5MTcV9.ausQ1xnSYljJewllGRU60Xq', 0, '2026-11-25 09:22:39', 0, 1, '2026-11-25 13:12:39'),
(3, 1, 'miguelitoperdomo09@gmail.com', 0, '$2b$10$wuZ1suYtJkkU1ZoV19kUG.aTx/bjEHwmA2.HHBVGIQ0No5QZYm8FO', 0, '2026-11-25 09:28:37', 1, 1, '2026-11-25 13:18:37'),
(4, 1, 'miguelitoperdomo09@gmail.com', 0, '$2b$10$tEkt8/17NEToi.Qrkcm3GeXvVtFSVFVPXElOYJUat/FuXCXVnwyLi', 0, '2026-11-25 09:35:01', 1, 1, '2026-11-25 13:25:01'),
(5, 1, 'miguelitoperdomo09@gmail.com', 0, '$2b$10$TVz/NhNa/nr06REzyJVeFuMSC/7q4zY8BJU2mq8U6L0dM8NtZLDEa', 1, '2026-11-25 09:35:46', 1, 1, '2026-11-25 13:25:46'),
(6, 42, 'miguelperdomomp09@gmail.com', 0, '$2b$10$b.920lv3KO5RLoELUoX64O7SWi0Sx2jCWbdZ8uHjAqi2NjcLejnEe', 0, '2026-11-25 13:28:09', 1, 1, '2026-11-25 17:18:09'),
(7, 1, 'miguelitoperdomo09@gmail.com', 0, '$2b$10$s/YkbmeYyr5vfhMTlomnquXrllF/tCtstDAalLgAAaqKR84yHP1Fy', 0, '2026-11-27 09:50:02', 1, 1, '2026-11-27 13:40:02'),
(8, 1, 'miguelitoperdomo09@gmail.com', 1, '$2b$10$92UFjvZWjMK3WBT3nekh2Okk7P2jpK8AJrjWBKMTh0nNlhS9Vsdu6', 0, '2026-12-03 09:40:31', 0, 1, '2026-12-03 13:30:31'),
(9, 1, 'miguelitoperdomo09@gmail.com', 1, '$2b$10$6V95Ozb51/pK4B4k8/xGwujvI11FDOFRjWbt/4.omp7Q05mTAoZGG', 3, '2026-12-03 09:40:53', 1, 1, '2026-12-03 13:30:53'),
(10, 40, 'janet36912@gmail.com', 1, '$2b$10$LEtRH1b0.QH2CcBJ6IlzHuIE71BmsMSq57IeTiWtkip.pW1cWTw6K', 0, '2026-12-03 09:51:27', 1, 1, '2026-12-03 13:41:27'),
(11, 40, 'janet36912@gmail.com', 0, '$2b$10$20Wk0OR5PX/eLBlyU4MXN.sRBktqaQipbzAiqhzmAB4t25xnIUoBu', 0, '2026-12-03 09:59:48', 1, 1, '2026-12-03 13:49:48'),
(12, 43, 'edwarjavier@gmail.com', 0, '$2b$10$CRaFIqn1Uv20KI5I8eNjX.KHDhtBnZbBjXtNp/.aOn/Bl6ALTjR.G', 0, '2026-12-10 09:28:01', 1, 1, '2026-12-10 13:18:01'),
(13, 1, 'miguelitoperdomo09@gmail.com', 0, '$2b$10$93F0MpzjkPlWajKxZu8zlOaw7ig0JnVDjptnxh29GYMiLTCXAO0bq', 0, '2026-12-10 09:55:04', 1, 0, '2026-12-10 13:45:04');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `rol`
--

CREATE TABLE `rol` (
  `Id` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `rol`
--

INSERT INTO `rol` (`Id`, `nombre`, `estado`) VALUES
(6, 'Administrador', 'Activo'),
(7, 'Empleado', 'Activo'),
(8, 'Administrador', 'Activo'),
(9, 'Empleado', 'Activo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `subdivision`
--

CREATE TABLE `subdivision` (
  `Id` int(11) NOT NULL,
  `id_pantalla` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `subdivision`
--

INSERT INTO `subdivision` (`Id`, `id_pantalla`, `nombre`, `estado`) VALUES
(1, 1, 'Bancos Nacionales', 'Activo'),
(2, 1, 'Billeretas Digitales', 'Activo'),
(3, 2, 'General', 'Activo'),
(4, 5, 'Administración', 'Activo'),
(5, 5, 'Trabajadores', 'Activo'),
(6, 5, 'Tecnología', 'Activo'),
(7, 1, 'Bancos Internacionales', 'Activo'),
(8, 3, 'Públicas', 'Activo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuario`
--

CREATE TABLE `usuario` (
  `Id` int(11) NOT NULL,
  `cedula` varchar(20) NOT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activo',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `cambiar_password` tinyint(1) UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuario`
--

INSERT INTO `usuario` (`Id`, `cedula`, `correo`, `password`, `estado`, `created_at`, `cambiar_password`) VALUES
(1, '12345678', 'miguelitoperdomo09@gmail.com', '$2b$10$Y/rr4uOG2cCijrwYHO6Dk.OFDRUSdGVx7Spm7fLIId8QHkeHyPwQm', 'Activo', '2026-11-04 18:09:25', 0),
(11, '87654321', 'juanp@gmail.com', '$2b$10$bWIFqHNPxBsuZKq78nZ/cufh2ZunhoYH1NlL3CL72dDH3FiJYh3PC', 'Activo', '2026-11-05 12:49:29', 1),
(14, '963852741', 'marialejandracastillo@gmail.com', '88888888', 'Activo', '2026-11-06 13:56:40', 1),
(27, '11212121212', 'prueba@gmail.com', '$2b$10$gE9gtI0t9d.l1BkCcQ58g.YEc9eyYQZLVlG.SBLqRSHbPeZ6jMlHm', 'Inactivo', '2026-11-10 17:33:44', 1),
(28, '29956611', 'eu@gmail.com', '$2b$10$V/EZ00PLHOcc9kgUXZ25D.ElKkju8zvkBYTl7VUE6XrYIq2Et6tP6', 'Activo', '2026-11-13 13:41:13', 1),
(31, '9865742', 'pruebas@gmail.com', '$2b$10$EhO2IKw7QRwQI/CPSC7GrupFfKyqlTGd7IQ98lIqy4ujBTrlbdZXu', 'Activo', '2026-11-13 18:53:53', 0),
(32, '00000000', '0000@gmail.com', '$2b$10$BCqPmnMSPGkfDSm9Xd3M5u9Gp885dX2LfAq.LbWNdagLxWtPCLkjK', 'Activo', '2026-11-13 19:03:04', 0),
(33, '28539837', 'andis@gmail.com', '$2b$10$MrwTNT.8inL5eWbL9lFYUue1RnO7.TM6ALlQyOtFe0K2Tc4l9tGdK', 'Activo', '2026-11-13 19:41:25', 0),
(34, '18952713', 'elcardenal@gmail.com', '$2b$10$mbzs6ZRKY88iLpjAmpkPteaC35fXV.xltRhuuFq3UnmIDAeNPIwcq', 'Activo', '2026-11-13 19:51:57', 0),
(35, '55555555', '5@gmail.com', '$2b$10$i9BaPEfiU.gm/wiM6to2F.5cZCu9R28Wg1wbl15tJGE.B0.tGHHTy', 'Activo', '2026-11-16 12:28:03', 1),
(36, '666666', '67@gmail.com', '$2b$10$QcuJRWyng4z6qcOrmmZkaeZaIZFbS7J02wZE8zxYaBAsba6KtM7gW', 'Activo', '2026-11-16 12:31:15', 0),
(37, '7777777', 'p7@gmail.com', '$2b$10$vuYYntK3QFZvPF9XP0YvqOteL6FADGpRHv1xN7NGOBwPZPfTQ.Sua', 'Inactivo', '2026-11-16 14:17:54', 0),
(38, '30266815', 'mariita@gmail.com', '$2b$10$wy3nfvsbnrbxpax0eqqztOEG46QO5qmkNs9NPLJKZ9EY8J2D6wLeq', 'Activo', '2026-11-17 13:50:16', 1),
(39, '29587885', 'cesar@gmail.com', '$2b$10$7rCcCkfIQEwye7/MnkiAbePDXcr47fLcWhMeJzgQKEML91BEobrVW', 'Activo', '2026-11-17 13:51:23', 0),
(40, '28566198', 'janet36912@gmail.com', '$2b$10$gcHuHRqk.608Ku1OsnU.j.5BKL6chXCRecWgYlZbtvA3QUuqfSK/2', 'Activo', '2026-11-17 15:58:03', 0),
(42, '78965412', 'miguelperdomomp09@gmail.com', '$2b$10$G7ov8eOpL9M2Ur6sM7vTr.7v0qfG.lMjj8kItn3r9msoj11z2kJju', 'Activo', '2026-11-25 15:10:49', 0),
(43, '10777342', 'edwarjavier@gmail.com', '$2b$10$qC2dKZ0kqiShPp4iTgi0BeKO1g.m2DWsg3gezBM8Asg1wuoT1ItIe', 'Activo', '2026-11-27 13:31:13', 0),
(44, '98765432', '123456@gmail.com', '$2b$10$vDQx/AI/eYAJUgTCJifRK.Bw8DFj5aRP6fXFl212RomYttsdO/zIe', 'Activo', '2026-11-27 13:37:20', 0),
(49, '123456787', NULL, '$2b$10$pLWg5bhMwAnzazNH.Wb45eLelC3c9QMqlLRpnH/j18dZxj9JgOXZm', 'Activo', '2026-12-02 18:16:56', 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `carrusel`
--
ALTER TABLE `carrusel`
  ADD PRIMARY KEY (`Id`);

--
-- Indices de la tabla `departamentos`
--
ALTER TABLE `departamentos`
  ADD PRIMARY KEY (`Id`),
  ADD UNIQUE KEY `uq_departamento_nombre` (`nombre`);

--
-- Indices de la tabla `enlaces`
--
ALTER TABLE `enlaces`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `id_subdivision` (`id_subdivision`);

--
-- Indices de la tabla `gerencia`
--
ALTER TABLE `gerencia`
  ADD PRIMARY KEY (`Id`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `info_usuario`
--
ALTER TABLE `info_usuario`
  ADD PRIMARY KEY (`Id`),
  ADD UNIQUE KEY `id_usuario` (`id_usuario`),
  ADD KEY `id_gerencia` (`id_gerencia`) USING BTREE,
  ADD KEY `Id_rol` (`Id_rol`),
  ADD KEY `idx_info_usuario_departamento` (`id_departamento`);

--
-- Indices de la tabla `pantallas`
--
ALTER TABLE `pantallas`
  ADD PRIMARY KEY (`Id`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indices de la tabla `recuperacion_password`
--
ALTER TABLE `recuperacion_password`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_rec_usuario` (`id_usuario`);

--
-- Indices de la tabla `rol`
--
ALTER TABLE `rol`
  ADD PRIMARY KEY (`Id`);

--
-- Indices de la tabla `subdivision`
--
ALTER TABLE `subdivision`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `id_pantalla` (`id_pantalla`);

--
-- Indices de la tabla `usuario`
--
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`Id`),
  ADD UNIQUE KEY `cedula` (`cedula`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `carrusel`
--
ALTER TABLE `carrusel`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `departamentos`
--
ALTER TABLE `departamentos`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `enlaces`
--
ALTER TABLE `enlaces`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `gerencia`
--
ALTER TABLE `gerencia`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `info_usuario`
--
ALTER TABLE `info_usuario`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT de la tabla `pantallas`
--
ALTER TABLE `pantallas`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de la tabla `recuperacion_password`
--
ALTER TABLE `recuperacion_password`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de la tabla `rol`
--
ALTER TABLE `rol`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `subdivision`
--
ALTER TABLE `subdivision`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `usuario`
--
ALTER TABLE `usuario`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=50;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `enlaces`
--
ALTER TABLE `enlaces`
  ADD CONSTRAINT `fk_enlaces_subdivision` FOREIGN KEY (`id_subdivision`) REFERENCES `subdivision` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `info_usuario`
--
ALTER TABLE `info_usuario`
  ADD CONSTRAINT `fk_info_usuario_departamento` FOREIGN KEY (`id_departamento`) REFERENCES `departamentos` (`Id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `info_usuario_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `info_usuario_ibfk_2` FOREIGN KEY (`id_gerencia`) REFERENCES `gerencia` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `info_usuario_ibfk_3` FOREIGN KEY (`Id_rol`) REFERENCES `rol` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `recuperacion_password`
--
ALTER TABLE `recuperacion_password`
  ADD CONSTRAINT `fk_rec_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`Id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `subdivision`
--
ALTER TABLE `subdivision`
  ADD CONSTRAINT `fk_subdivision_pantalla` FOREIGN KEY (`id_pantalla`) REFERENCES `pantallas` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
