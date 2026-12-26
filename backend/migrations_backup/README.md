Migration scripts are generated and committed using Flask-Migrate:

    flask --app run.py db init
    flask --app run.py db migrate -m "initial schema"
    flask --app run.py db upgrade

Do not generate or apply schema changes automatically at serverless function startup.
