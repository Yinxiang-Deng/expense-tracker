#!/bin/bash
git pull
cd docker
docker compose up -d --build
docker image prune -f
echo "更新完成！"