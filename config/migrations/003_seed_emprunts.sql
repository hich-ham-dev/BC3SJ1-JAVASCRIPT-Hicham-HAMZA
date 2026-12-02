INSERT INTO `emprunts` (`utilisateur_id`, `livre_id`, `date_emprunt`, `date_retour_prevue`)
SELECT `id`, 1, CURDATE() - INTERVAL 27 DAY, CURDATE() + INTERVAL 3 DAY
FROM `utilisateurs`
WHERE `email` = 'marc@lord.com';

UPDATE `livres` SET `statut` = 'emprunté' WHERE `id` = 1;
