import json
import mysql.connector

with open('atividades-ficticias.json', 'r', encoding='utf-8') as f:
    dados = json.load(f)

conn = mysql.connector.connect(
    host='127.0.0.1',
    user='root',
    password='Sofia1902!B',
    database='pet_saude_clima'
)
cursor = conn.cursor()

cursor.execute("TRUNCATE TABLE atividades;")

for item in dados:
    cursor.execute("""
        INSERT INTO atividades (id, pessoa, semana, data, tipo, horas, descricao, evidencia, status)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
    """, (
        item.get('id'),
        item.get('pessoa'),
        item.get('semana'),
        item.get('data'),
        item.get('tipo'),
        item.get('horas'),
        item.get('descricao'),
        item.get('evidencia'),
        item.get('status')
    ))

conn.commit()
cursor.close()
conn.close()
print(f"{len(dados)} registros carregados com sucesso!")