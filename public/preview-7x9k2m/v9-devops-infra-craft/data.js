/* Prototype 9 "Schnittbild" - reference architecture model (classic script, no modules).
   Everything in this file describes an illustrative reference architecture.
   Snippets and outputs were authored offline; addresses come from
   documentation ranges (RFC 5737) and RFC 1918 space. */
(function () {
  'use strict';

  var L = function (de, en) { return { de: de, en: en }; };
  var R = String.raw;

  /* ------------------------------------------------------------------ UI */
  /* Strings for the Schnittbild and the shared controls. Page sections about
     the person keep their strings in profile.js. */
  var ui = {
    jump: L('Springen zu', 'Jump to'),
    jumpAria: L('Schnellsprung öffnen', 'Open quick jump'),
    langAria: L('Sprache wechseln', 'Switch language'),
    themeAria: L('Farbschema wechseln', 'Switch color scheme'),
    themeDark: L('Dunkel', 'Dark'),
    themeLight: L('Hell', 'Light'),

    benchNote: L('Illustrativ: Adressen aus Dokumentationsbereichen, Ausgaben offline verfasst, kein reales System.', 'Illustrative: documentation address ranges, outputs authored offline, no real system.'),
    scenario: L('Szenario', 'Scenario'),
    lens: L('Linse', 'Lens'),
    lensPath: L('Pfad', 'Path'),
    lensCode: L('Code', 'Code'),
    lensSignal: L('Signal', 'Signal'),
    lensCost: L('Kosten', 'Cost'),
    view: L('Ansicht', 'View'),
    tiltAxo: L('Axonometrie', 'Axonometric'),
    tiltFlat: L('Schnitt', 'Section'),
    stageCap: L('ref-eks · eu-central-1 · illustrativ', 'ref-eks · eu-central-1 · illustrative'),
    stageAlt: L('Fünf Ebenen in der Reihenfolge der Anfrage: Edge, VPC, Node, Pod, Data. Die Hops der Anfrage lassen sich über die Leiste unter dem Schnittbild einzeln durchgehen; der Paket-Header zum gewählten Hop steht in der Detailkarte.', 'Five layers in request order: Edge, VPC, Node, Pod, Data. The bar below the cutaway steps through the request hop by hop; the packet header for the selected hop is shown in the detail card.'),
    layers: L('Ebenen', 'Layers'),
    layer: L('Ebene', 'Layer'),
    symptom: L('Symptom', 'Symptom'),
    cause: L('Ursache', 'Cause'),
    fix: L('Fix', 'Fix'),
    early: L('Frühwarnung', 'Early alert'),
    modeVerdict: L('Befund', 'Finding'),
    modeGuide: L('Untersuchen', 'Investigate'),
    mode: L('Inhalt der Detailkarte', 'Detail card content'),
    paneAria: L('Details zum gewählten Hop oder zur gewählten Ebene', 'Details for the selected hop or layer'),
    stepOf: L('Schritt {n} von {m}', 'Step {n} of {m}'),
    back: L('Zurück', 'Back'),
    next: L('Weiter', 'Next'),
    restart: L('Von vorn', 'Start over'),
    refTitle: L('Gesunde Anfrage', 'Healthy request'),
    refReq: 'GET /orders/42',
    refText: L('Zehn Hops über fünf Ebenen, jede Header-Änderung markiert.', 'Ten hops across five layers, every header change marked.'),
    refHint: L('Die vier Befunde F1 bis F4 zeigen, was auf demselben Weg schiefgehen kann. Symptom und Ursache liegen dabei nie auf derselben Ebene.', 'Findings F1 to F4 show what can go wrong along the same route. Symptom and cause never sit on the same layer.'),

    pktTitle: L('Paket-Header', 'Packet header'),
    hopOf: L('Hop {n} von {m}', 'Hop {n} of {m}'),
    hops: L('Hops', 'Hops'),
    hopbarAria: L('Hops der Anfrage durchgehen', 'Step through the request hops'),
    hopCount: L('Hop {n} / {m}', 'Hop {n} / {m}'),
    hopPrev: L('Zurück', 'Prev'),
    hopNext: L('Nächster Hop', 'Next hop'),
    hopNextShort: L('Nächster', 'Next'),
    hopPlay: L('Durchlauf', 'Play'),
    hopPause: L('Pause', 'Pause'),
    hopHint: L('Schrittweise durchgehen oder direkt einen Knoten im Schnittbild anklicken.', 'Step through hop by hop or click any node in the cutaway.'),
    playOff: L('Durchlauf angehalten', 'Playback paused'),
    fSrc: L('Quelle', 'Source'),
    fDst: L('Ziel', 'Destination'),
    fProto: L('Protokoll', 'Protocol'),
    fTls: L('TLS', 'TLS'),
    fNat: L('NAT', 'NAT'),
    fL7: L('Anwendung', 'Application'),
    fT: L('Zeit', 'Elapsed'),
    changed: L('geändert', 'changed'),
    changedN: L('{n} Felder geändert', '{n} fields changed'),
    changed1: L('1 Feld geändert', '1 field changed'),
    added: L('neu', 'new'),
    was: L('vorher', 'before'),
    newFlow: L('Neue Verbindung', 'New connection'),
    noChange: L('Header unverändert', 'Header unchanged'),
    by: L('durch', 'by'),

    codeTitle: L('Code, dem diese Ebene gehört', 'Code that owns this layer'),
    files: L('Dateien', 'Files'),
    sigTitle: L('Signale auf dieser Ebene', 'Signals on this layer'),
    source: L('Quelle', 'Source'),
    hold: L('for', 'for'),
    severity: L('Stufe', 'Severity'),
    costTitle: L('Kostentreiber auf dieser Ebene', 'Cost drivers on this layer'),
    billed: L('Abgerechnet', 'Billed'),
    lever: L('Hebel', 'Lever'),
    costNone: L('Keine eigene Rechnungsposition', 'No billing line of its own'),
    costNote: L('Bewusst ohne Preise: Sie ändern sich, die Treiber bleiben.', 'No prices on purpose: they change, the drivers stay.'),

    evidence: L('Belege', 'Evidence'),
    evidenceSub: L('Drei Messungen, der Fix und die Regel, die es beim nächsten Mal früher meldet. Alle Ausgaben sind illustrativ.', 'Three probes, the fix, and the rule that reports it earlier next time. All outputs are illustrative.'),
    probe: L('Messung', 'Probe'),
    reading: L('Lesart', 'Reading'),
    tradeoff: L('Trade-off', 'Trade-off'),
    locked: L('Erscheint in Schritt {n}', 'Revealed in step {n}'),
    scroll: L('Codeblock, horizontal scrollbar', 'Code block, scrolls horizontally'),

    prTitle: L('Arbeitsweise', 'Working principles'),
    prSub: L('Fünf Haltungen, jede mit einer Konsequenz in der Architektur.', 'Five stances, each with one consequence in the architecture.'),
    prCons: L('Konsequenz', 'Consequence'),
    dpTitle: L('Wo ich zuerst hinschaue', 'Where I look first'),
    dpSub: L('Je Ebene eine Frage und die ersten Handgriffe, bevor ein Dashboard geöffnet wird.', 'One question per layer and the first moves, before any dashboard is opened.'),
    dpOpen: L('Im Schnittbild zeigen', 'Show in the Schnittbild'),

    ctOpen: L('Nachricht vorbereiten', 'Draft a message'),
    ctCopy: L('Adresse kopieren', 'Copy address'),
    ctCopied: L('Adresse kopiert', 'Address copied'),
    ctCopyFail: L('Kopieren nicht möglich. Adresse: info@teddschreiner.de', 'Copy not possible. Address: info@teddschreiner.de'),
    ctTopic: L('Thema', 'Topic'),
    ctTopics: [
      L('Plattform und Kubernetes', 'Platform and Kubernetes'),
      L('Netzwerk und Automatisierung', 'Network and automation'),
      L('Observability und Betrieb', 'Observability and operations'),
      L('Etwas anderes', 'Something else')
    ],
    ctName: L('Name (optional)', 'Name (optional)'),
    ctMsg: L('Nachricht', 'Message'),
    ctMsgHint: L('Mindestens 20 Zeichen, höchstens 1200.', 'At least 20 characters, at most 1200.'),
    ctErrShort: L('Noch {n} Zeichen, damit die Nachricht genug Kontext hat.', '{n} more characters so the message carries enough context.'),
    ctPreview: L('Vorschau', 'Preview'),
    ctPreviewEmpty: L('Die Vorschau erscheint, sobald die Nachricht lang genug ist.', 'The preview appears once the message is long enough.'),
    ctTo: L('An', 'To'),
    ctSubject: L('Betreff', 'Subject'),
    ctSubjectPrefix: L('Austausch', 'Exchange'),
    ctGreeting: L('Guten Tag Herr Schreiner,', 'Hello Tedd,'),
    ctRegards: L('Viele Grüße', 'Best regards'),
    ctSend: L('Im Mailprogramm öffnen', 'Open in mail app'),
    ctNothing: L('Es wird nichts übertragen. Die Nachricht entsteht erst in Ihrem Mailprogramm.', 'Nothing is transmitted. The message only comes into being in your mail app.'),
    close: L('Schließen', 'Close'),

    palTitle: L('Schnellsprung', 'Quick jump'),
    palPlaceholder: L('Abschnitt, Fallstudie, Ebene oder Befund', 'Section, case study, layer or finding'),
    palEmpty: L('Kein Treffer. Probieren Sie „Werdegang“, „F3“ oder „Kontakt“.', 'No match. Try “career”, “F3” or “contact”.'),
    palHint: L('Pfeiltasten wählen, Enter springt, Esc schließt.', 'Arrow keys select, Enter jumps, Esc closes.'),
    gSection: L('Abschnitt', 'Section'),
    gScenario: L('Szenario', 'Scenario'),
    gLens: L('Linse', 'Lens'),
    gLayer: L('Ebene', 'Layer'),
    gView: L('Ansicht', 'View'),
    cmdTop: L('Zum Seitenanfang', 'Top of page'),
    cmdTilt: L('Axonometrie und Schnitt umschalten', 'Toggle axonometric and section'),
    cmdTheme: L('Hell und Dunkel umschalten', 'Toggle light and dark'),
    cmdLang: L('Sprache: English', 'Sprache: Deutsch'),
    cmdMode: L('Befund und Untersuchen umschalten', 'Toggle finding and investigate'),
    cmdPlay: L('Durchlauf starten oder anhalten', 'Start or pause playback'),

    illusTag: L('illustrativ', 'illustrative'),
    notOnPath: L('Diese Anfrage berührt die Ebene {p} nicht. Die Linsen Code, Signal und Kosten zeigen, was dort liegt.', 'This request does not touch the {p} layer. The Code, Signal and Cost lenses show what lives there.'),
    stepsAria: L('Schritte der Untersuchung', 'Investigation steps'),
    current: L('aktuell', 'current'),

    footFonts: L('Schrift: Atkinson Hyperlegible Next und Mono, lokal eingebunden.', 'Type: Atkinson Hyperlegible Next and Mono, served locally.')
  };

  /* -------------------------------------------------------------- plates */
  /* u: position along the plate, lane: B(ack) / M(id) / F(ront). The inbound
     request runs on the front lane, service and egress traffic on the back. */
  var plates = [
    {
      id: 'edge', n: '01', name: 'Edge',
      sub: L('DNS, ALB, TLS', 'DNS, ALB, TLS'),
      desc: L('Öffentliches DNS, ALB-Listener und TLS-Terminierung. Ein Ingress mit `ingressClassName: alb` erzeugt den Load Balancer; er ergänzt `X-Forwarded-*`.', 'Public DNS, ALB listener and TLS termination. An Ingress with `ingressClassName: alb` creates the load balancer; it adds `X-Forwarded-*`.'),
      nodes: [
        { id: 'dns', label: 'Public DNS', u: 0.16, lane: 'M' },
        { id: 'lsn', label: 'Listener :443', u: 0.50, lane: 'M' },
        { id: 'tg', label: 'Target Group', u: 0.84, lane: 'M' }
      ]
    },
    {
      id: 'vpc', n: '02', name: 'VPC',
      sub: L('Subnetze, Routen, SG, NAT', 'Subnets, routes, SG, NAT'),
      desc: L('Subnetze je Availability Zone, Route-Tabellen, Security Groups und NACLs sowie das NAT-Gateway für ausgehenden Verkehr.', 'Subnets per availability zone, route tables, security groups and NACLs, plus the NAT gateway for egress.'),
      nodes: [
        { id: 'rt', label: 'Route Table', u: 0.14, lane: 'B' },
        { id: 'nat', label: 'NAT Gateway', u: 0.38, lane: 'B' },
        { id: 'sub', label: 'Subnets / AZ', u: 0.60, lane: 'F' },
        { id: 'sg', label: 'SG / NACL', u: 0.84, lane: 'F' }
      ]
    },
    {
      id: 'node', n: '03', name: 'Node',
      sub: L('ENI, veth, conntrack, iptables', 'ENI, veth, conntrack, iptables'),
      desc: L('Der Linux-Host: ENI des VPC CNI, veth-Paare, netfilter mit conntrack, die iptables-Regeln von kube-proxy und die Baseline aus dem Image-Build.', 'The Linux host: VPC CNI ENIs, veth pairs, netfilter with conntrack, kube-proxy’s iptables rules and the baseline from the image build.'),
      nodes: [
        { id: 'ct', label: 'conntrack', u: 0.14, lane: 'B' },
        { id: 'kp', label: 'kube-proxy', u: 0.38, lane: 'B' },
        { id: 'veth', label: 'veth', u: 0.60, lane: 'F' },
        { id: 'eni', label: 'ENI', u: 0.84, lane: 'F' }
      ]
    },
    {
      id: 'pod', n: '04', name: 'Pod',
      sub: L('Service, CoreDNS, Container, cgroup', 'Service, CoreDNS, container, cgroup'),
      desc: L('Kubernetes-Sicht: Service und EndpointSlice, CoreDNS, der Container und seine cgroup-v2-Grenzen.', 'The Kubernetes view: Service and EndpointSlice, CoreDNS, the container and its cgroup v2 limits.'),
      nodes: [
        { id: 'cdns', label: 'CoreDNS', u: 0.14, lane: 'F' },
        { id: 'svc', label: 'Service', u: 0.38, lane: 'B' },
        { id: 'ctr', label: 'Container', u: 0.60, lane: 'F' },
        { id: 'cg', label: 'cgroup v2', u: 0.84, lane: 'F' }
      ]
    },
    {
      id: 'data', n: '05', name: 'Data',
      sub: L('PgBouncer, PostgreSQL', 'PgBouncer, PostgreSQL'),
      desc: L('PostgreSQL und davor PgBouncer als Connection Pooler.', 'PostgreSQL with PgBouncer in front as the connection pooler.'),
      nodes: [
        { id: 'pgb', label: 'PgBouncer', u: 0.14, lane: 'B' },
        { id: 'pg', label: 'PostgreSQL', u: 0.50, lane: 'B' }
      ]
    }
  ];

  /* ---------------------------------------------------------------- code */
  var code = {
    edge: [
      {
        file: 'ingress.yaml', lang: 'yaml',
        role: L('Kubernetes: erzeugt ALB, Listener und Target Group', 'Kubernetes: creates ALB, listener and target group'),
        src: R`apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: api
  namespace: shop
  annotations:
    alb.ingress.kubernetes.io/scheme: internet-facing
    alb.ingress.kubernetes.io/target-type: ip
    alb.ingress.kubernetes.io/listen-ports: '[{"HTTPS":443}]'
    alb.ingress.kubernetes.io/ssl-policy: ELBSecurityPolicy-TLS13-1-2-2021-06
    alb.ingress.kubernetes.io/healthcheck-path: /readyz
    # certificate: discovered in ACM via spec.rules[].host
spec:
  ingressClassName: alb
  rules:
    - host: app.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: api
                port:
                  number: 8080`
      },
      {
        file: 'dns.tf', lang: 'hcl',
        role: L('Terraform: Alias-Record auf den ALB des Ingress', 'Terraform: alias record onto the Ingress-managed ALB'),
        src: R`data "aws_lb" "api" {
  tags = {
    "elbv2.k8s.aws/cluster" = "ref-eks"
    "ingress.k8s.aws/stack" = "shop/api"
  }
}

resource "aws_route53_record" "app" {
  zone_id = aws_route53_zone.public.zone_id
  name    = "app.example.com"
  type    = "A"

  alias {
    name                   = data.aws_lb.api.dns_name
    zone_id                = data.aws_lb.api.zone_id
    evaluate_target_health = true
  }
}`
      }
    ],
    vpc: [
      {
        file: 'network.auto.tfvars.json', lang: 'json',
        role: L('Network Source of Truth: die eine Stelle für CIDRs und Zonen', 'Network Source of Truth: the one place for CIDRs and zones'),
        src: R`{
  "network": {
    "account_id": "123456789012",
    "region": "eu-central-1",
    "vpc_cidr": "10.0.0.0/16",
    "service_cidr": "172.20.0.0/16",
    "zones": {
      "a": { "public": "10.0.0.0/24", "private": "10.0.16.0/20", "data": "10.0.8.0/24" },
      "b": { "public": "10.0.1.0/24", "private": "10.0.32.0/20", "data": "10.0.9.0/24" },
      "c": { "public": "10.0.2.0/24", "private": "10.0.48.0/20", "data": "10.0.10.0/24" }
    }
  }
}`
      },
      {
        file: 'vpc.tf', lang: 'hcl',
        role: L('Terraform: Subnetze, NAT und Regeln aus der Source of Truth', 'Terraform: subnets, NAT and rules derived from the source of truth'),
        src: `resource "aws_subnet" "private" {
  for_each          = var.network.zones
  vpc_id            = aws_vpc.this.id
  cidr_block        = each.value.private
  availability_zone = "\${var.network.region}\${each.key}"

  tags = { "kubernetes.io/role/internal-elb" = "1" }
}

resource "aws_nat_gateway" "this" {
  for_each      = var.network.zones
  allocation_id = aws_eip.nat[each.key].id
  subnet_id     = aws_subnet.public[each.key].id
}

resource "aws_route" "private_egress" {
  for_each               = var.network.zones
  route_table_id         = aws_route_table.private[each.key].id
  destination_cidr_block = "0.0.0.0/0"
  nat_gateway_id         = aws_nat_gateway.this[each.key].id
}

# Reference the ALB's group, not a CIDR.
resource "aws_vpc_security_group_ingress_rule" "alb_to_pods" {
  security_group_id            = aws_security_group.pods.id
  referenced_security_group_id = aws_security_group.alb.id
  ip_protocol                  = "tcp"
  from_port                    = 8080
  to_port                      = 8080
}`
      }
    ],
    node: [
      {
        file: 'node-baseline.yml', lang: 'yaml',
        role: L('Ansible: Kernel-Baseline, im Image-Build eingebacken', 'Ansible: kernel baseline, baked in at image build'),
        src: R`- name: Node baseline for EKS workers (image build)
  hosts: all
  become: true
  tasks:
    - name: Load conntrack early so its sysctls exist at boot
      ansible.builtin.copy:
        dest: /etc/modules-load.d/conntrack.conf
        content: "nf_conntrack\n"
        mode: "0644"

    - name: Apply network sysctls
      ansible.posix.sysctl:
        name: "{{ item.name }}"
        value: "{{ item.value }}"
        sysctl_file: /etc/sysctl.d/90-node-baseline.conf
        sysctl_set: true
        state: present
        reload: true
      loop:
        - { name: net.ipv4.ip_local_port_range, value: "1024 65535" }
        - { name: net.core.somaxconn, value: "4096" }
        # stay below the NAT gateway's 350 s idle timeout
        - { name: net.ipv4.tcp_keepalive_time, value: "300" }`
      },
      {
        file: 'eks-addons.tf', lang: 'hcl',
        role: L('Terraform: VPC CNI und kube-proxy als verwaltete Add-ons', 'Terraform: VPC CNI and kube-proxy as managed add-ons'),
        src: R`resource "aws_eks_addon" "vpc_cni" {
  cluster_name = aws_eks_cluster.ref.name # "ref-eks"
  addon_name   = "vpc-cni"

  configuration_values = jsonencode({
    env = {
      ENABLE_PREFIX_DELEGATION = "true"
      WARM_PREFIX_TARGET       = "1"
    }
  })
}

resource "aws_eks_addon" "kube_proxy" {
  cluster_name = aws_eks_cluster.ref.name
  addon_name   = "kube-proxy"

  configuration_values = jsonencode({
    mode = "iptables"
  })
}`
      }
    ],
    pod: [
      {
        file: 'deployment.yaml', lang: 'yaml',
        role: L('Kubernetes: Requests, Limits, Probes und DNS-Optionen', 'Kubernetes: requests, limits, probes and DNS options'),
        src: R`apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: shop
spec:
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      dnsConfig:
        options:
          - { name: ndots, value: "2" }
          - { name: single-request-reopen }
      containers:
        - name: api
          image: registry.example/shop/api:1.8.2
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet: { path: /readyz, port: 8080 }
          resources:
            requests: { cpu: 500m, memory: 512Mi }
            limits: { memory: 512Mi }`
      },
      {
        file: 'service.yaml', lang: 'yaml',
        role: L('Kubernetes: stabile Adresse, EndpointSlices dahinter', 'Kubernetes: stable address with EndpointSlices behind it'),
        src: R`apiVersion: v1
kind: Service
metadata:
  name: api
  namespace: shop
spec:
  type: ClusterIP
  selector: { app: api }
  ports:
    - name: http
      port: 8080
      targetPort: 8080`
      }
    ],
    data: [
      {
        file: 'pgbouncer.ini', lang: 'ini',
        role: L('PgBouncer: Pool an der Datenbank bemessen, nicht an der Pod-Zahl', 'PgBouncer: pool sized by the database, not by pod count'),
        src: R`[databases]
shop = host=db.internal.example port=5432 dbname=shop

[pgbouncer]
listen_port = 6432
pool_mode = transaction
max_client_conn = 2000
default_pool_size = 40
reserve_pool_size = 5
max_db_connections = 120
server_idle_timeout = 60
max_prepared_statements = 200`
      },
      {
        file: 'database.tf', lang: 'hcl',
        role: L('Terraform: Parameter und Subnetze der Datenbank', 'Terraform: database parameters and subnets'),
        src: R`resource "aws_db_subnet_group" "data" {
  name       = "shop-data"
  subnet_ids = [for z in keys(var.network.zones) : aws_subnet.data[z].id]
}

resource "aws_db_parameter_group" "shop" {
  name   = "shop-postgres16"
  family = "postgres16"

  parameter {
    name         = "max_connections"
    value        = "200"
    apply_method = "pending-reboot"
  }
}`
      }
    ]
  };

  /* ------------------------------------------------------------- signals */
  var signals = {
    edge: [
      {
        id: 'edge.p99', name: 'alb-target-response-time-p99', kind: 'CloudWatch',
        source: 'CloudWatch · AWS/ApplicationELB', hold: '5 × 60 s', sev: 'ticket', lang: 'hcl',
        why: L('Der Rand der Verteilung, nicht der Mittelwert. Hier wird sichtbar, was tiefer im Stapel entsteht.', 'The tail of the distribution, not the mean. This is where problems from deeper in the stack surface.'),
        src: R`resource "aws_cloudwatch_metric_alarm" "alb_p99" {
  alarm_name          = "ref-alb-target-response-time-p99"
  namespace           = "AWS/ApplicationELB"
  metric_name         = "TargetResponseTime"
  dimensions          = { LoadBalancer = data.aws_lb.api.arn_suffix }
  extended_statistic  = "p99"
  period              = 60
  evaluation_periods  = 5
  threshold           = 0.5
  comparison_operator = "GreaterThanThreshold"
}`
      },
      {
        id: 'edge.504', name: 'alb-elb-504', kind: 'CloudWatch',
        source: 'CloudWatch · AWS/ApplicationELB', hold: '3 × 60 s', sev: 'page', lang: 'hcl',
        why: L('504 kommt vom Load Balancer selbst: Das Ziel hat im Idle-Timeout nicht geantwortet.', 'A 504 comes from the load balancer itself: the target did not answer within the idle timeout.'),
        src: R`resource "aws_cloudwatch_metric_alarm" "alb_504" {
  alarm_name          = "ref-alb-elb-504"
  namespace           = "AWS/ApplicationELB"
  metric_name         = "HTTPCode_ELB_504_Count"
  dimensions          = { LoadBalancer = data.aws_lb.api.arn_suffix }
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 3
  threshold           = 0
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
}`
      }
    ],
    vpc: [
      {
        id: 'vpc.natactive', name: 'nat-active-connections', kind: 'CloudWatch',
        source: 'CloudWatch · AWS/NATGateway', hold: '5 × 60 s', sev: 'ticket', lang: 'hcl',
        why: L('Meldet sich bei rund 70 % der 55.000 Verbindungen, die eine Elastic IP zu einem Ziel tragen kann.', 'Fires at roughly 70 % of the 55,000 connections one Elastic IP can carry to a single destination.'),
        src: R`resource "aws_cloudwatch_metric_alarm" "nat_active" {
  for_each            = aws_nat_gateway.this
  alarm_name          = format("ref-nat-%s-active-connections", each.key)
  namespace           = "AWS/NATGateway"
  metric_name         = "ActiveConnectionCount"
  dimensions          = { NatGatewayId = each.value.id }
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 5
  threshold           = 40000
  comparison_operator = "GreaterThanThreshold"
}`
      },
      {
        id: 'vpc.naterr', name: 'nat-error-port-allocation', kind: 'CloudWatch',
        source: 'CloudWatch · AWS/NATGateway', hold: '3 × 60 s', sev: 'page', lang: 'hcl',
        why: L('Größer null heißt: Verbindungen werden bereits abgewiesen.', 'Above zero means connections are already being refused.'),
        src: R`resource "aws_cloudwatch_metric_alarm" "nat_ports" {
  for_each            = aws_nat_gateway.this
  alarm_name          = format("ref-nat-%s-error-port-allocation", each.key)
  namespace           = "AWS/NATGateway"
  metric_name         = "ErrorPortAllocation"
  dimensions          = { NatGatewayId = each.value.id }
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 3
  threshold           = 0
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
}`
      }
    ],
    node: [
      {
        id: 'node.insert', name: 'ConntrackInsertFailed', kind: 'PromQL',
        source: 'node_exporter · conntrack collector', hold: '10m', sev: 'ticket', lang: 'promql',
        why: L('Zählt verlorene Einträge beim Einfügen. Steigt auch dann, wenn die Tabelle fast leer ist.', 'Counts entries lost on insert. Rises even when the table is almost empty.'),
        src: R`sum by (instance) (
  increase(node_nf_conntrack_stat_insert_failed[5m])
) > 0`
      },
      {
        id: 'node.fill', name: 'ConntrackTableFilling', kind: 'PromQL',
        source: 'node_exporter', hold: '5m', sev: 'ticket', lang: 'promql',
        why: L('Der Füllstand der Tabelle. Ein anderes Problem als das Rennen in F2, deshalb ein eigener Alert.', 'How full the table is. A different problem from the race in F2, hence its own alert.'),
        src: R`node_nf_conntrack_entries
  / node_nf_conntrack_entries_limit > 0.8`
      }
    ],
    pod: [
      {
        id: 'pod.throttle', name: 'CPUThrottlingHigh', kind: 'PromQL',
        source: 'cAdvisor · kubelet /metrics/cadvisor', hold: '15m', sev: 'ticket', lang: 'promql',
        why: L('Anteil der CFS-Perioden, in denen der Container angehalten wurde. Schlägt an, bevor p99 kippt.', 'Share of CFS periods in which the container was paused. Fires before p99 tips over.'),
        src: R`sum by (namespace, pod, container) (
  rate(container_cpu_cfs_throttled_periods_total{container!=""}[5m])
)
/
sum by (namespace, pod, container) (
  rate(container_cpu_cfs_periods_total{container!=""}[5m])
) > 0.25`
      },
      {
        id: 'pod.coredns', name: 'CoreDNSLatencyHigh', kind: 'PromQL',
        source: 'CoreDNS · prometheus plugin', hold: '10m', sev: 'ticket', lang: 'promql',
        why: L('Misst nur Anfragen, die CoreDNS erreichen. In F2 bleibt dieser Alert still; deshalb gehört ein Signal auf Ebene 03 dazu.', 'Only measures queries that reach CoreDNS. In F2 this alert stays silent, which is why layer 03 needs its own signal.'),
        src: R`histogram_quantile(0.99,
  sum by (le) (
    rate(coredns_dns_request_duration_seconds_bucket[5m])
  )
) > 0.25`
      }
    ],
    data: [
      {
        id: 'data.pgconn', name: 'PostgresConnectionsHigh', kind: 'PromQL',
        source: 'postgres_exporter', hold: '5m', sev: 'page', lang: 'promql',
        why: L('Belegung gegen die harte Grenze. Bei 80 % ist noch Zeit zu handeln.', 'Usage against the hard limit. At 80 % there is still time to act.'),
        src: R`sum by (instance) (pg_stat_activity_count)
  / on (instance) pg_settings_max_connections > 0.8`
      },
      {
        id: 'data.pgbwait', name: 'PgBouncerClientsWaiting', kind: 'PromQL',
        source: 'pgbouncer_exporter', hold: '2m', sev: 'ticket', lang: 'promql',
        why: L('Wartende Clients sind das früheste Zeichen, dass der Pool zu klein oder die Datenbank zu langsam ist.', 'Waiting clients are the earliest sign that the pool is too small or the database too slow.'),
        src: R`sum by (database) (
  pgbouncer_pools_client_waiting_connections
) > 0`
      }
    ]
  };

  /* --------------------------------------------------------------- costs */
  var costs = {
    edge: {
      items: [
        {
          driver: L('ALB: Stunden und LCU', 'ALB: hours and LCUs'),
          unit: L('Je Stunde und je LCU-Stunde. Es zählt die höchste von vier Dimensionen: neue Verbindungen, aktive Verbindungen, verarbeitete Bytes, Regel-Auswertungen.', 'Per hour and per LCU-hour. The highest of four dimensions counts: new connections, active connections, processed bytes, rule evaluations.'),
          lever: L('Mehrere Ingresses über `alb.ingress.kubernetes.io/group.name` auf einen ALB legen, statt einen Load Balancer je Service.', 'Share one ALB across Ingresses via `alb.ingress.kubernetes.io/group.name` instead of one load balancer per service.')
        },
        {
          driver: L('Öffentliche IPv4-Adressen', 'Public IPv4 addresses'),
          unit: L('Je Adresse und Stunde; ein öffentlicher ALB hält eine je Availability Zone.', 'Per address and hour; an internet-facing ALB holds one per availability zone.'),
          lever: L('Nur öffentlich machen, was öffentlich erreichbar sein muss; alles andere als `internal`.', 'Expose only what must be reachable publicly; everything else stays `internal`.')
        }
      ]
    },
    vpc: {
      items: [
        {
          driver: L('NAT-Gateway', 'NAT gateway'),
          unit: L('Je Stunde und Gateway, zusätzlich je verarbeitetem GB.', 'Per hour and gateway, plus per GB processed.'),
          lever: L('Gateway-Endpoints für S3 und DynamoDB, Interface-Endpoints für ECR und ähnliche Dienste, sobald das Volumen es trägt.', 'Gateway endpoints for S3 and DynamoDB, interface endpoints for ECR and similar services once volume justifies them.')
        },
        {
          driver: L('Verkehr zwischen Availability Zones', 'Traffic between availability zones'),
          unit: L('Je GB, in beide Richtungen.', 'Per GB, in both directions.'),
          lever: L('Ein NAT-Gateway je Zone, damit Egress die Zone nicht wechselt; Topology Aware Routing für gesprächige Services.', 'One NAT gateway per zone so egress stays in-zone; topology aware routing for chatty services.')
        },
        {
          driver: L('VPC Flow Logs', 'VPC flow logs'),
          unit: L('Je GB Ingestion und Speicherung.', 'Per GB ingested and stored.'),
          lever: L('Nach S3 statt in CloudWatch Logs schreiben; Aggregationsintervall und Filter bewusst wählen.', 'Write to S3 instead of CloudWatch Logs; choose aggregation interval and filter deliberately.')
        }
      ]
    },
    node: {
      items: [
        {
          driver: L('EC2-Instanzstunden', 'EC2 instance hours'),
          unit: L('Je Instanzstunde. Die Zahl der Nodes folgt den Requests der Pods, nicht ihrer Auslastung.', 'Per instance hour. Node count follows pod requests, not their utilisation.'),
          lever: L('Requests am gemessenen Bedarf ausrichten und das Bin-Packing prüfen.', 'Align requests with measured demand and review bin-packing.')
        },
        {
          driver: L('Log-Ingestion', 'Log ingestion'),
          unit: L('Je GB, das vom Node in den Log-Dienst geht.', 'Per GB shipped from the node into the log service.'),
          lever: L('Log-Level und Sampling in der Anwendung, begrenzte Aufbewahrung.', 'Log level and sampling in the application, bounded retention.')
        }
      ]
    },
    pod: {
      items: [],
      none: L('Ein Pod erscheint auf keiner Rechnung. Seine Requests und Replicas entscheiden aber, wie viele Nodes Ebene 03 braucht, und ein Limit wie in F3, wie viel davon nutzbar ist.', 'A pod never appears on an invoice. Its requests and replicas decide how many nodes layer 03 needs, though, and a limit like the one in F3 decides how much of that is usable.')
    },
    data: {
      items: [
        {
          driver: L('Datenbank-Instanzstunden', 'Database instance hours'),
          unit: L('Je Stunde und Instanzklasse; Multi-AZ hält eine zweite Instanz vor.', 'Per hour and instance class; Multi-AZ keeps a second instance on standby.'),
          lever: L('PgBouncer statt der nächstgrößeren Klasse, wenn allein `max_connections` der Grund wäre.', 'PgBouncer instead of the next larger class when `max_connections` would be the only reason.')
        },
        {
          driver: L('Speicher, IOPS und Backups', 'Storage, IOPS and backups'),
          unit: L('Je GB und Monat; provisionierte IOPS und Durchsatz getrennt.', 'Per GB-month; provisioned IOPS and throughput billed separately.'),
          lever: L('IOPS und Durchsatz am gemessenen Profil bemessen; Aufbewahrung der Backups festlegen statt erben.', 'Size IOPS and throughput to the measured profile; set backup retention instead of inheriting it.')
        }
      ]
    }
  };

  /* ----------------------------------------------------------- scenarios */
  var H = {
    get: 'GET /orders/42',
    host: 'Host: app.example.com',
    xff: 'X-Forwarded-For: 192.0.2.44',
    xfp: 'X-Forwarded-Proto: https',
    xfport: 'X-Forwarded-Port: 443'
  };
  var tlsClient = 'TLS 1.3 · SNI app.example.com';
  var tlsVpc = L('am ALB terminiert, HTTP/1.1 im VPC', 'terminated at the ALB, HTTP/1.1 inside the VPC');
  var tlsDb = 'TLS 1.3 · sslmode=verify-full';
  var none = '—';

  var pClient = { src: '192.0.2.44:51514', dst: '198.51.100.10:443', proto: 'TCP', tls: tlsClient, nat: none, l7: [H.get, H.host], t: '18 ms' };
  var pAlbPod = { src: '10.0.1.37:28842', dst: '10.0.21.14:8080', proto: 'TCP', tls: tlsVpc, nat: none, l7: [H.get, H.host, H.xff, H.xfp, H.xfport], t: '19 ms' };
  var mix = function (base, over) {
    var o = {}, k;
    for (k in base) { o[k] = base[k]; }
    for (k in over) { o[k] = over[k]; }
    return o;
  };

  var qA = 'A? api.partner.example.shop.svc.cluster.local';
  var qAAAA = 'AAAA? api.partner.example.shop.svc.cluster.local';

  var scenarios = [
    /* ------------------------------------------------------------ healthy */
    {
      id: 'ok', tag: 'Ref', finding: false,
      short: L('Gesunde Anfrage', 'Healthy request'),
      title: L('Gesunde Anfrage', 'Healthy request'),
      hops: [
        {
          at: 'edge.dns',
          title: L('Name auflösen', 'Resolve the name'),
          note: L('Der Client fragt nach `app.example.com`. Der Alias-Record zeigt auf den ALB und liefert dessen öffentliche Adressen.', 'The client asks for `app.example.com`. The alias record points at the ALB and returns its public addresses.'),
          pkt: { src: '192.0.2.44:53211', dst: '192.0.2.53:53', proto: 'UDP', tls: none, nat: none, l7: ['A? app.example.com'], t: '0 ms' }
        },
        {
          at: 'edge.lsn', newFlow: true,
          title: L('TCP und TLS zum Listener', 'TCP and TLS to the listener'),
          note: L('Handshake mit dem Listener auf :443. Das Zertifikat liegt am Load Balancer; hier endet die Verschlüsselung des Clients.', 'Handshake with the listener on :443. The certificate lives on the load balancer; the client’s encryption ends here.'),
          pkt: pClient
        },
        {
          at: 'edge.tg', newFlow: true,
          title: L('ALB wählt ein Ziel', 'ALB picks a target'),
          note: L('`target-type: ip`: Der ALB öffnet eine eigene Verbindung direkt zur Pod-IP und ergänzt `X-Forwarded-*`. Kein NodePort, kein kube-proxy auf dem Hinweg.', '`target-type: ip`: the ALB opens its own connection straight to the pod IP and adds `X-Forwarded-*`. No NodePort, no kube-proxy on the way in.'),
          pkt: pAlbPod
        },
        {
          at: 'vpc.sg', via: 'B',
          title: L('Route und Security Group', 'Route and security group'),
          note: L('Lokale Route im VPC `10.0.0.0/16`. Die Security Group der Pods erlaubt tcp/8080 nur aus der Gruppe des ALB, als Referenz statt als CIDR.', 'Local route inside VPC `10.0.0.0/16`. The pods’ security group allows tcp/8080 only from the ALB’s group, by reference rather than CIDR.'),
          pkt: pAlbPod
        },
        {
          at: 'node.eni',
          title: L('ENI zum veth', 'ENI to veth'),
          note: L('Die Pod-IP ist eine sekundäre Adresse am ENI des Nodes (VPC CNI). Policy-Routing leitet auf das veth-Paar des Pods. Kein NAT; conntrack merkt sich nur den Zustand.', 'The pod IP is a secondary address on the node’s ENI (VPC CNI). Policy routing steers the packet to the pod’s veth pair. No NAT; conntrack only keeps state.'),
          pkt: mix(pAlbPod, { t: '20 ms' })
        },
        {
          at: 'pod.ctr',
          title: L('Container nimmt an', 'Container accepts'),
          note: L('Der Prozess akzeptiert auf :8080. Ab hier gelten die Grenzen der cgroup: `cpu.max` und `memory.max`.', 'The process accepts on :8080. From here the cgroup’s limits apply: `cpu.max` and `memory.max`.'),
          pkt: mix(pAlbPod, { t: '21 ms' })
        },
        {
          at: 'pod.svc', newFlow: true,
          title: L('Abfrage an die Datenbank', 'Query to the database'),
          note: L('Der Dienst verbindet sich mit `pgbouncer.data.svc.cluster.local`. CoreDNS liefert die ClusterIP: eine virtuelle Adresse, die auf keinem Interface liegt.', 'The service connects to `pgbouncer.data.svc.cluster.local`. CoreDNS returns the ClusterIP: a virtual address that sits on no interface.'),
          pkt: { src: '10.0.21.14:41822', dst: '172.20.48.20:6432', proto: 'TCP', tls: none, nat: none, l7: ['PostgreSQL wire protocol', 'Query: SELECT ... FROM orders'], t: '22 ms' }
        },
        {
          at: 'node.kp',
          title: L('kube-proxy: DNAT', 'kube-proxy: DNAT'),
          note: L('Die Kette `KUBE-SERVICES` schreibt das Ziel auf einen Endpoint aus dem EndpointSlice um. conntrack hält die Zuordnung für den Rückweg.', 'The `KUBE-SERVICES` chain rewrites the destination to an endpoint from the EndpointSlice. conntrack keeps the mapping for the way back.'),
          pkt: { src: '10.0.21.14:41822', dst: '10.0.37.52:6432', proto: 'TCP', tls: none, nat: { k: 'DNAT', a: '172.20.48.20:6432', b: '10.0.37.52:6432', by: 'kube-proxy' }, l7: ['PostgreSQL wire protocol', 'Query: SELECT ... FROM orders'], t: '22 ms' }
        },
        {
          at: 'data.pgb', newFlow: true,
          title: L('PgBouncer verteilt', 'PgBouncer hands out'),
          note: L('PgBouncer hält wenige Server-Verbindungen und vergibt sie je Transaktion. Zur Datenbank läuft eine eigene, verschlüsselte Verbindung.', 'PgBouncer keeps a few server connections and hands them out per transaction. A separate, encrypted connection runs to the database.'),
          pkt: { src: '10.0.37.52:50122', dst: '10.0.8.10:5432', proto: 'TCP', tls: tlsDb, nat: none, l7: ['PostgreSQL wire protocol', 'Query: SELECT ... FROM orders'], t: '23 ms' }
        },
        {
          at: 'data.pg',
          title: L('PostgreSQL antwortet', 'PostgreSQL answers'),
          note: L('Die Abfrage läuft, die Antwort nimmt denselben Weg zurück. conntrack kehrt das DNAT um; der ALB verschlüsselt wieder für den Client.', 'The query runs and the reply takes the same route back. conntrack reverses the DNAT; the ALB encrypts again for the client.'),
          pkt: { src: '10.0.37.52:50122', dst: '10.0.8.10:5432', proto: 'TCP', tls: tlsDb, nat: none, l7: ['PostgreSQL wire protocol', 'DataRow: 1 row'], t: '31 ms' }
        }
      ]
    },

    /* ----------------------------------------------------------------- F1 */
    {
      id: 'f1', tag: 'F1', finding: true,
      short: L('Connect-Timeouts', 'Connect timeouts'),
      title: L('Connect-Timeouts zur externen API unter Last', 'Connect timeouts to an external API under load'),
      symptom: 'pod.ctr', cause: 'vpc.nat',
      verdict: {
        symptom: L('Unter Last laufen neue Verbindungen zu `api.partner.example` in Connect-Timeouts; bestehende funktionieren weiter.', 'Under load, new connections to `api.partner.example` time out on connect; established ones keep working.'),
        cause: L('Das NAT-Gateway hat je Elastic IP 55.000 Quellports für ein Ziel aus IP, Port und Protokoll. Sie sind belegt, `ErrorPortAllocation` steigt.', 'The NAT gateway has 55,000 source ports per Elastic IP for one destination of IP, port and protocol. They are in use and `ErrorPortAllocation` rises.'),
        fix: L('Verbindungen wiederverwenden (Keep-Alive, Pool). Als Reserve sekundäre Elastic IPs am NAT-Gateway; für AWS-Dienste ein VPC-Endpoint.', 'Reuse connections (keep-alive, pooling). As headroom, secondary Elastic IPs on the NAT gateway; for AWS services a VPC endpoint.'),
        alert: L('`ActiveConnectionCount` über 40.000 für 5 Minuten, lange bevor `ErrorPortAllocation` zählt.', '`ActiveConnectionCount` above 40,000 for 5 minutes, well before `ErrorPortAllocation` starts counting.')
      },
      hops: [
        {
          at: 'pod.ctr', flag: 'warn',
          title: L('Neue Verbindung zur Partner-API', 'New connection to the partner API'),
          note: L('Jeder Request öffnet eine eigene TCP-Verbindung zu `api.partner.example`. Unter Last sind das Tausende gleichzeitige Flows auf dasselbe Ziel.', 'Every request opens its own TCP connection to `api.partner.example`. Under load that means thousands of concurrent flows to one destination.'),
          pkt: { src: '10.0.21.14:41822', dst: '203.0.113.80:443', proto: 'TCP', tls: L('Handshake steht aus', 'handshake pending'), nat: none, l7: ['SYN'], t: '0 ms' }
        },
        {
          at: 'node.ct', via: 'B',
          title: L('Erstes SNAT am Node', 'First SNAT on the node'),
          note: L('Für Ziele außerhalb des VPC schreibt das VPC CNI die Quelle auf die primäre Adresse des Nodes um (`AWS-SNAT-CHAIN-0`). Die conntrack-Tabelle hat reichlich Platz.', 'For destinations outside the VPC, the VPC CNI rewrites the source to the node’s primary address (`AWS-SNAT-CHAIN-0`). The conntrack table has plenty of room.'),
          pkt: { src: '10.0.20.5:50211', dst: '203.0.113.80:443', proto: 'TCP', tls: L('Handshake steht aus', 'handshake pending'), nat: { k: 'SNAT', a: '10.0.21.14:41822', b: '10.0.20.5:50211', by: 'VPC CNI' }, l7: ['SYN'], t: '0 ms' }
        },
        {
          at: 'vpc.rt', via: 'B',
          title: L('Route zum NAT-Gateway', 'Route to the NAT gateway'),
          note: L('Die Route-Tabelle des privaten Subnetzes kennt für `0.0.0.0/0` genau einen Ausgang: das NAT-Gateway der eigenen Zone.', 'The private subnet’s route table knows exactly one exit for `0.0.0.0/0`: the NAT gateway of its own zone.'),
          pkt: { src: '10.0.20.5:50211', dst: '203.0.113.80:443', proto: 'TCP', tls: L('Handshake steht aus', 'handshake pending'), nat: { k: 'SNAT', a: '10.0.21.14:41822', b: '10.0.20.5:50211', by: 'VPC CNI' }, l7: ['SYN'], t: '1 ms' }
        },
        {
          at: 'vpc.nat', flag: 'fail',
          title: L('Kein freier Quellport', 'No free source port'),
          note: L('Das NAT-Gateway bildet auf eine Elastic IP ab. Zu einem einzelnen Ziel sind damit höchstens 55.000 gleichzeitige Verbindungen möglich. Alle belegt: Das SYN wird verworfen, der Client läuft in seinen Timeout.', 'The NAT gateway maps onto one Elastic IP. That allows at most 55,000 concurrent connections to a single destination. All taken: the SYN is dropped and the client runs into its timeout.'),
          pkt: { src: L('198.51.100.20: kein Port frei', '198.51.100.20: no port free'), dst: '203.0.113.80:443', proto: 'TCP', tls: L('Handshake steht aus', 'handshake pending'), nat: { k: 'SNAT', a: '10.0.20.5:50211', b: L('198.51.100.20: abgewiesen', '198.51.100.20: refused'), by: 'NAT Gateway' }, l7: [L('SYN verworfen', 'SYN dropped')], t: L('Timeout nach 5 s', 'timeout after 5 s') }
        }
      ],
      steps: [
        { k: 'symptom', plate: 'pod', hop: 0, title: L('Connect-Timeouts unter Last', 'Connect timeouts under load'), text: L('Der Dienst meldet Timeouts beim Verbindungsaufbau zu `api.partner.example`. Bestehende Verbindungen funktionieren, bei wenig Last ist alles in Ordnung.', 'The service reports timeouts while connecting to `api.partner.example`. Existing connections work, and at low load everything is fine.') },
        { k: 'decoy', plate: 'pod', hop: 0, title: L('Die Partner-API ist es nicht', 'It is not the partner API'), text: L('Statusseite grün, ein einzelner `curl` aus einem Debug-Pod klappt sofort. Der Verdacht fällt auf die eigene Anwendung, doch CPU und Speicher sind unauffällig.', 'Status page green, a single `curl` from a debug pod succeeds instantly. Suspicion turns to the application itself, yet CPU and memory look normal.') },
        { k: 'p1', plate: 'pod', hop: 0, title: L('In welcher Phase hängt es?', 'Which phase is stuck?'), text: L('`curl -w` trennt die Phasen. Der Timeout fällt in den Verbindungsaufbau: DNS ist schnell, TLS beginnt gar nicht erst. Es fehlt die Antwort auf das SYN.', '`curl -w` separates the phases. The timeout falls into connect: DNS is fast and TLS never starts. The answer to the SYN is missing.') },
        { k: 'p2', plate: 'node', hop: 1, title: L('Den Node ausschließen', 'Rule out the node'), text: L('Der Node macht das erste SNAT. Seine conntrack-Tabelle ist zu einem Sechstel gefüllt; hier geht nichts verloren.', 'The node performs the first SNAT. Its conntrack table is one sixth full; nothing is lost here.') },
        { k: 'cause', plate: 'vpc', hop: 3, title: L('Ursache: Quellports am NAT-Gateway', 'Cause: source ports on the NAT gateway'), text: L('`ErrorPortAllocation` ist größer null. Das Gateway findet für neue Verbindungen zu diesem einen Ziel keinen freien Quellport mehr.', '`ErrorPortAllocation` is above zero. The gateway can no longer find a free source port for new connections to this one destination.') },
        { k: 'fix', plate: 'vpc', hop: 3, title: L('Fix und Frühwarnung', 'Fix and early alert'), text: L('Zuerst die Ursache im Client: Verbindungen wiederverwenden. Dann Reserve schaffen mit sekundären Elastic IPs. Der Alarm meldet sich bei 40.000 aktiven Verbindungen.', 'First the cause in the client: reuse connections. Then add headroom with secondary Elastic IPs. The alarm fires at 40,000 active connections.') }
      ],
      probes: [
        {
          plate: 'pod', title: L('Phase des Timeouts', 'Phase of the timeout'),
          read: L('DNS in 4 ms, kein Connect: Das SYN bleibt unbeantwortet.', 'DNS in 4 ms, no connect: the SYN goes unanswered.'),
          src: R`$ kubectl -n shop exec deploy/api -- curl -sS -o /dev/null -m 5 \
    -w 'dns=%{time_namelookup} connect=%{time_connect}\n' \
    https://api.partner.example/health
curl: (28) Connection timed out after 5001 milliseconds
dns=0.004211 connect=0.000000`
        },
        {
          plate: 'node', title: L('conntrack-Tabelle am Node', 'conntrack table on the node'),
          read: L('16 % belegt. Der Node verwirft nichts.', '16 % in use. The node drops nothing.'),
          src: R`$ sysctl net.netfilter.nf_conntrack_count \
    net.netfilter.nf_conntrack_max
net.netfilter.nf_conntrack_count = 41822
net.netfilter.nf_conntrack_max = 262144`
        },
        {
          plate: 'vpc', title: L('Port-Zuteilung am NAT-Gateway', 'Port allocation on the NAT gateway'),
          read: L('Tausende abgewiesene Zuteilungen in zehn Minuten.', 'Thousands of refused allocations within ten minutes.'),
          src: R`$ aws cloudwatch get-metric-statistics \
    --namespace AWS/NATGateway --metric-name ErrorPortAllocation \
    --dimensions Name=NatGatewayId,Value=nat-0a1b2c3d4e5f67890 \
    --start-time "$(date -u -d '-15 min' +%FT%TZ)" \
    --end-time "$(date -u +%FT%TZ)" --period 300 --statistics Sum \
    --query 'sort_by(Datapoints,&Timestamp)[].Sum' --output text
0.0     1843.0  2291.0`
        }
      ],
      fix: {
        file: 'vpc.tf', lang: 'hcl',
        title: L('Sekundäre Elastic IPs am NAT-Gateway', 'Secondary Elastic IPs on the NAT gateway'),
        tradeoff: L('Keep-Alive behebt die Ursache, die zweite Adresse schafft nur Reserve. Jede zusätzliche Elastic IP muss bei Partnern mit IP-Allowlist freigeschaltet werden.', 'Keep-alive fixes the cause; the second address only buys headroom. Every additional Elastic IP has to be allow-listed by partners that filter on IP.'),
        src: R`resource "aws_eip" "nat_secondary" {
  for_each = var.network.zones
  domain   = "vpc"
}

resource "aws_nat_gateway" "this" {
  for_each      = var.network.zones
  allocation_id = aws_eip.nat[each.key].id
  subnet_id     = aws_subnet.public[each.key].id

  # each extra address adds 55,000 ports per destination
  secondary_allocation_ids = [aws_eip.nat_secondary[each.key].id]
}`
      },
      alert: 'vpc.natactive'
    },

    /* ----------------------------------------------------------------- F2 */
    {
      id: 'f2', tag: 'F2', finding: true,
      short: L('DNS: 5 s', 'DNS: 5 s'),
      title: L('Sporadische 5-Sekunden-Lookups, während CoreDNS grün ist', 'Sporadic 5-second DNS lookups while CoreDNS dashboards are green'),
      symptom: 'pod.ctr', cause: 'node.ct',
      verdict: {
        symptom: L('Einzelne Requests hängen ziemlich genau 5 s in der Namensauflösung. Latenz und Fehlerquote von CoreDNS sind unauffällig.', 'Individual requests hang for almost exactly 5 s in name resolution. CoreDNS latency and error rate look normal.'),
        cause: L('glibc schickt A und AAAA parallel über einen UDP-Socket. Beim DNAT auf CoreDNS verliert eines der Pakete das Rennen um den conntrack-Eintrag; `ndots:5` vervielfacht die Versuche.', 'glibc sends A and AAAA in parallel over one UDP socket. During DNAT to CoreDNS one packet loses the race for the conntrack entry; `ndots:5` multiplies the attempts.'),
        fix: L('NodeLocal DNSCache nimmt DNAT aus dem Pod-Pfad; `dnsConfig` setzt `ndots:2` und `single-request-reopen`. `nf_conntrack_max` zu erhöhen hilft nicht: Die Tabelle ist nicht voll.', 'NodeLocal DNSCache takes DNAT out of the pod’s path; `dnsConfig` sets `ndots:2` and `single-request-reopen`. Raising `nf_conntrack_max` does not help: the table is not full.'),
        alert: L('`node_nf_conntrack_stat_insert_failed` steigt über 10 Minuten (node_exporter).', '`node_nf_conntrack_stat_insert_failed` keeps rising for 10 minutes (node_exporter).')
      },
      hops: [
        {
          at: 'pod.ctr',
          title: L('getaddrinfo() startet', 'getaddrinfo() starts'),
          note: L('glibc schickt die A- und die AAAA-Anfrage parallel über denselben UDP-Socket. Wegen `ndots:5` zuerst mit angehängter Suchdomäne.', 'glibc sends the A and the AAAA query in parallel over the same UDP socket. Because of `ndots:5`, with a search domain appended first.'),
          pkt: { src: '10.0.21.14:38412', dst: '172.20.0.10:53', proto: 'UDP', tls: none, nat: none, l7: [qA, qAAAA], t: '0 ms' }
        },
        {
          at: 'node.kp',
          title: L('DNAT auf einen CoreDNS-Endpoint', 'DNAT to a CoreDNS endpoint'),
          note: L('Beide Pakete tragen dasselbe 5-Tupel. kube-proxy schreibt das Ziel um; der conntrack-Eintrag wird erst am Ende des Durchlaufs bestätigt.', 'Both packets carry the same 5-tuple. kube-proxy rewrites the destination; the conntrack entry is only confirmed at the end of the traversal.'),
          pkt: { src: '10.0.21.14:38412', dst: '10.0.22.9:53', proto: 'UDP', tls: none, nat: { k: 'DNAT', a: '172.20.0.10:53', b: '10.0.22.9:53', by: 'kube-proxy' }, l7: [qA, qAAAA], t: '0 ms' }
        },
        {
          at: 'node.ct', flag: 'fail',
          title: L('Rennen um den conntrack-Eintrag', 'Race for the conntrack entry'),
          note: L('Zwei Pakete, ein Tupel, zwei CPUs: Beim Bestätigen gewinnt eines, das andere wird verworfen. `insert_failed` zählt hoch, obwohl die Tabelle weit von voll entfernt ist.', 'Two packets, one tuple, two CPUs: on confirmation one wins and the other is dropped. `insert_failed` ticks up although the table is far from full.'),
          pkt: { src: '10.0.21.14:38412', dst: '10.0.22.9:53', proto: 'UDP', tls: none, nat: { k: 'DNAT', a: '172.20.0.10:53', b: '10.0.22.9:53', by: 'kube-proxy' }, l7: [qA, L('AAAA-Anfrage verworfen', 'AAAA query dropped')], t: '0 ms' }
        },
        {
          at: 'pod.cdns', via: 'B',
          title: L('CoreDNS beantwortet, was ankommt', 'CoreDNS answers what arrives'),
          note: L('Die A-Anfrage ist in rund einer Millisekunde beantwortet. Das verlorene Paket hat CoreDNS nie gesehen, deshalb bleiben seine Dashboards grün.', 'The A query is answered in about a millisecond. CoreDNS never saw the lost packet, which is why its dashboards stay green.'),
          pkt: { src: '10.0.21.14:38412', dst: '10.0.22.9:53', proto: 'UDP', tls: none, nat: { k: 'DNAT', a: '172.20.0.10:53', b: '10.0.22.9:53', by: 'kube-proxy' }, l7: [qA + ' NXDOMAIN'], t: '1 ms' }
        },
        {
          at: 'pod.ctr', flag: 'warn',
          title: L('glibc wartet fünf Sekunden', 'glibc waits five seconds'),
          note: L('Ohne Antwort auf AAAA läuft der Resolver in sein `timeout:5` und wiederholt die Anfrage. Die Anwendung sieht nur: Namensauflösung 5 s.', 'With no answer to AAAA the resolver runs into its `timeout:5` and retries. The application only sees: name lookup took 5 s.'),
          pkt: { src: '10.0.21.14:38412', dst: '172.20.0.10:53', proto: 'UDP', tls: none, nat: none, l7: [L('AAAA-Anfrage, zweiter Versuch', 'AAAA query, second attempt')], t: '5008 ms' }
        }
      ],
      steps: [
        { k: 'symptom', plate: 'pod', hop: 4, title: L('Fünf Sekunden, sporadisch', 'Five seconds, sporadically'), text: L('Einzelne Requests dauern ziemlich genau 5 s länger. Die Zeit fällt in die Namensauflösung, nicht in den Aufruf selbst.', 'Individual requests take almost exactly 5 s longer. The time is spent in name resolution, not in the call itself.') },
        { k: 'decoy', plate: 'pod', hop: 3, title: L('CoreDNS ist grün', 'CoreDNS is green'), text: L('Latenz, Fehlerquote und Auslastung von CoreDNS sind unauffällig. Auch `dig` aus dem Pod antwortet immer sofort; es stellt aber nur eine Anfrage je Socket.', 'CoreDNS latency, error rate and load look normal. `dig` from the pod also answers instantly every time, but it only sends one query per socket.') },
        { k: 'p1', plate: 'pod', hop: 4, title: L('Über die libc messen', 'Measure through libc'), text: L('`curl` geht denselben Weg wie die Anwendung: `getaddrinfo()` mit parallelem A und AAAA. In der Schleife tauchen die Ausreißer auf.', '`curl` takes the same route as the application: `getaddrinfo()` with parallel A and AAAA. In a loop the outliers show up.') },
        { k: 'p2', plate: 'pod', hop: 0, title: L('Wie viele Anfragen sind es?', 'How many queries is that?'), text: L('`ndots:5` und vier Suchdomänen: Ein externer Name erzeugt bis zu fünf Durchläufe mit je zwei Paketen. Jeder Durchlauf ist eine Gelegenheit für das Rennen.', '`ndots:5` and four search domains: one external name produces up to five rounds of two packets each. Every round is another chance for the race.') },
        { k: 'cause', plate: 'node', hop: 2, title: L('Ursache: conntrack-Rennen beim DNAT', 'Cause: conntrack race during DNAT'), text: L('`insert_failed` steigt, `drop` bleibt null, die Tabelle ist zu 15 % gefüllt. `nf_conntrack_max` zu erhöhen ändert nichts: Es ist ein Rennen um einen Eintrag, kein Platzmangel.', '`insert_failed` rises, `drop` stays at zero, the table is 15 % full. Raising `nf_conntrack_max` changes nothing: it is a race for one entry, not a lack of space.') },
        { k: 'fix', plate: 'node', hop: 2, title: L('Fix und Frühwarnung', 'Fix and early alert'), text: L('NodeLocal DNSCache beantwortet Anfragen auf dem Node, ohne DNAT, und spricht mit CoreDNS über TCP. `dnsConfig` senkt `ndots` und trennt A und AAAA auf zwei Sockets.', 'NodeLocal DNSCache answers queries on the node, without DNAT, and talks to CoreDNS over TCP. `dnsConfig` lowers `ndots` and splits A and AAAA onto two sockets.') }
      ],
      probes: [
        {
          plate: 'pod', title: L('Namensauflösung über die libc', 'Name lookup through libc'),
          read: L('2 von 200 Auflösungen dauern 5 s: genau der Timeout des Resolvers.', '2 of 200 lookups take 5 s: exactly the resolver’s timeout.'),
          src: R`$ kubectl -n shop exec deploy/api -- sh -c '
    for i in $(seq 1 200); do
      curl -so /dev/null -w "%{time_namelookup}\n" \
        https://api.partner.example/health
    done | sort -n | tail -3'
0.012409
5.008127
5.011864`
        },
        {
          plate: 'pod', title: L('Resolver-Konfiguration im Pod', 'Resolver configuration in the pod'),
          read: L('Vier Suchdomänen und `ndots:5`: bis zu fünf Durchläufe je externem Namen.', 'Four search domains and `ndots:5`: up to five rounds per external name.'),
          src: R`$ kubectl -n shop exec deploy/api -- cat /etc/resolv.conf
search shop.svc.cluster.local svc.cluster.local cluster.local eu-central-1.compute.internal
nameserver 172.20.0.10
options ndots:5`
        },
        {
          plate: 'node', title: L('conntrack-Zähler am Node', 'conntrack counters on the node'),
          read: L('`insert_failed` steigt, `drop` und `early_drop` bleiben null, Tabelle zu 15 % gefüllt.', '`insert_failed` rises, `drop` and `early_drop` stay at zero, table 15 % full.'),
          src: R`$ conntrack -S
cpu=0  found=0 invalid=97 insert=0 insert_failed=1273 drop=0 early_drop=0 error=0 search_restart=4
cpu=1  found=0 invalid=81 insert=0 insert_failed=1198 drop=0 early_drop=0 error=0 search_restart=2
$ sysctl net.netfilter.nf_conntrack_count \
    net.netfilter.nf_conntrack_max
net.netfilter.nf_conntrack_count = 38211
net.netfilter.nf_conntrack_max = 262144`
        }
      ],
      fix: {
        file: 'deployment.yaml', lang: 'yaml',
        title: L('`dnsConfig` im Pod, dazu NodeLocal DNSCache', '`dnsConfig` in the pod, plus NodeLocal DNSCache'),
        tradeoff: L('`single-request-reopen` wirkt nur mit glibc; musl ignoriert die Option. NodeLocal DNSCache ist ein weiteres DaemonSet, das betrieben und überwacht werden will.', '`single-request-reopen` only works with glibc; musl ignores the option. NodeLocal DNSCache is one more DaemonSet that needs operating and monitoring.'),
        src: R`spec:
  template:
    spec:
      dnsConfig:
        options:
          # fewer search-domain rounds for external names
          - name: ndots
            value: "2"
          # glibc: separate sockets for A and AAAA
          - name: single-request-reopen`
      },
      alert: 'node.insert'
    },

    /* ----------------------------------------------------------------- F3 */
    {
      id: 'f3', tag: 'F3', finding: true,
      short: L('p99 verdoppelt', 'p99 doubled'),
      title: L('p99-Latenz verdoppelt sich, der CPU-Graph bleibt ruhig', 'p99 latency doubles while the CPU graph looks calm'),
      symptom: 'edge.lsn', cause: 'pod.cg',
      verdict: {
        symptom: L('p99 der Antwortzeit am ALB verdoppelt sich. p50, Fehlerquote und CPU-Auslastung wirken unauffällig.', 'p99 response time at the ALB doubles. p50, error rate and CPU utilisation look normal.'),
        cause: L('`cpu.max` steht auf `50000 100000`. Der Kernel hält den Container in jeder dritten 100-ms-Periode an; ein Minutenmittel verdeckt das.', '`cpu.max` is set to `50000 100000`. The kernel pauses the container in every third 100 ms period; a one-minute average hides that.'),
        fix: L('CPU-Limit entfernen und den Request auf den gemessenen Bedarf setzen. Wo Limits Pflicht sind: die Thread-Zahl am Limit ausrichten.', 'Remove the CPU limit and set the request to measured demand. Where limits are mandatory: align the thread count with the limit.'),
        alert: L('Anteil gedrosselter CFS-Perioden über 25 % für 15 Minuten (cAdvisor).', 'Share of throttled CFS periods above 25 % for 15 minutes (cAdvisor).')
      },
      hops: [
        {
          at: 'edge.lsn', flag: 'warn',
          title: L('Messpunkt: Antwortzeit am ALB', 'Measuring point: response time at the ALB'),
          note: L('Der ALB misst `TargetResponseTime` vom Absenden an das Ziel bis zum ersten Byte der Antwort. Alles, was darunter Zeit kostet, landet in dieser einen Zahl.', 'The ALB measures `TargetResponseTime` from sending to the target until the first byte of the response. Whatever costs time below ends up in this one number.'),
          pkt: pClient
        },
        {
          at: 'vpc.sg', newFlow: true,
          title: L('ALB zum Pod', 'ALB to the pod'),
          note: L('Neue Verbindung vom ALB zur Pod-IP. Route und Security Group kosten keine messbare Zeit.', 'A new connection from the ALB to the pod IP. Route and security group cost no measurable time.'),
          pkt: pAlbPod
        },
        {
          at: 'node.veth',
          title: L('Zustellung in den Pod', 'Delivery into the pod'),
          note: L('ENI, Policy-Routing, veth: kein NAT, keine Warteschlange.', 'ENI, policy routing, veth: no NAT, no queueing.'),
          pkt: mix(pAlbPod, { t: '20 ms' })
        },
        {
          at: 'pod.ctr',
          title: L('Container nimmt an', 'Container accepts'),
          note: L('Der Request wartet auf einen Worker. Acht Threads teilen sich ein Limit von 500m.', 'The request waits for a worker. Eight threads share a limit of 500m.'),
          pkt: mix(pAlbPod, { t: '21 ms' })
        },
        {
          at: 'pod.cg', flag: 'fail',
          title: L('CFS-Quota aufgebraucht', 'CFS quota used up'),
          note: L('Acht Threads verbrauchen 50 ms Quota in gut 6 ms Wandzeit. Danach hält der Kernel den Container an, bis die nächste Periode beginnt: bis zu 94 ms Stillstand.', 'Eight threads burn 50 ms of quota in just over 6 ms of wall time. After that the kernel pauses the container until the next period starts: up to 94 ms of standstill.'),
          pkt: mix(pAlbPod, { t: '104 ms' })
        }
      ],
      steps: [
        { k: 'symptom', plate: 'edge', hop: 0, title: L('p99 verdoppelt sich', 'p99 doubles'), text: L('`TargetResponseTime` p99 liegt doppelt so hoch wie üblich. p50 ist unverändert, es gibt keine 5xx. Der Load Balancer ist nur der Ort, an dem es sichtbar wird.', '`TargetResponseTime` p99 sits at twice its usual level. p50 is unchanged and there are no 5xx. The load balancer is merely where it becomes visible.') },
        { k: 'decoy', plate: 'pod', hop: 3, title: L('Der CPU-Graph ist ruhig', 'The CPU graph is calm'), text: L('Die Pods liegen bei knapp der Hälfte ihres CPU-Limits, die Nodes haben Luft. Naheliegender Schluss: CPU ist es nicht. Der Graph mittelt aber über eine Minute.', 'The pods sit just under half their CPU limit and the nodes have headroom. The obvious conclusion: not CPU. But the graph averages over a minute.') },
        { k: 'p1', plate: 'pod', hop: 3, title: L('Den Mittelwert nachmessen', 'Re-measure the average'), text: L('`kubectl top` zeigt dasselbe Bild wie das Dashboard. Das widerlegt nichts; es zeigt nur, wie grob die Messung ist.', '`kubectl top` shows the same picture as the dashboard. That disproves nothing; it only shows how coarse the measurement is.') },
        { k: 'p2', plate: 'pod', hop: 4, title: L('In die cgroup schauen', 'Look into the cgroup'), text: L('`cpu.max` und `cpu.stat` zeigen, was der Kernel tatsächlich tut: 50 ms Quota je 100 ms, und in jeder dritten Periode wurde gedrosselt.', '`cpu.max` and `cpu.stat` show what the kernel actually does: 50 ms of quota per 100 ms, and throttling in every third period.') },
        { k: 'cause', plate: 'pod', hop: 4, title: L('Ursache: CFS-Quota', 'Cause: CFS quota'), text: L('Der Anteil gedrosselter Perioden ist bei allen Pods des Deployments hoch. Die Latenz entsteht beim Warten auf die nächste Periode, nicht beim Rechnen.', 'The share of throttled periods is high across all pods of the deployment. The latency comes from waiting for the next period, not from computing.') },
        { k: 'fix', plate: 'pod', hop: 4, title: L('Fix und Frühwarnung', 'Fix and early alert'), text: L('CPU-Limit entfernen, Request auf den gemessenen Bedarf setzen; der Speicher bleibt begrenzt. Der Alert auf den Drossel-Anteil meldet sich, bevor p99 kippt.', 'Remove the CPU limit and set the request to measured demand; memory stays bounded. The alert on the throttled share fires before p99 tips over.') }
      ],
      probes: [
        {
          plate: 'pod', title: L('CPU-Auslastung der Pods', 'Pod CPU usage'),
          read: L('Unter 50 % des Limits von 500m. Ein Minutenmittel kann 100-ms-Perioden nicht zeigen.', 'Below 50 % of the 500m limit. A one-minute average cannot show 100 ms periods.'),
          src: R`$ kubectl -n shop top pod -l app=api --containers
POD                   NAME   CPU(cores)   MEMORY(bytes)
api-7c9d8b6f5-k2xqp   api    236m         412Mi
api-7c9d8b6f5-w8ndz   api    221m         398Mi`
        },
        {
          plate: 'pod', title: L('Quota und Drosselung in der cgroup', 'Quota and throttling in the cgroup'),
          read: L('138.411 von 412.866 Perioden gedrosselt: 34 %.', '138,411 of 412,866 periods throttled: 34 %.'),
          src: R`$ kubectl -n shop exec api-7c9d8b6f5-k2xqp -c api -- \
    cat /sys/fs/cgroup/cpu.max /sys/fs/cgroup/cpu.stat
50000 100000
usage_usec 1843392011
user_usec 1501220934
system_usec 342171077
nr_periods 412866
nr_throttled 138411
throttled_usec 6207311842`
        },
        {
          plate: 'pod', title: L('Drossel-Anteil je Pod (cAdvisor)', 'Throttled share per pod (cAdvisor)'),
          read: L('Beide Pods über 30 %: Es liegt am Limit, nicht an einem einzelnen Pod.', 'Both pods above 30 %: it is the limit, not one particular pod.'),
          src: R`$ promtool query instant http://prometheus.monitoring.svc:9090 '
    sum by (pod) (rate(container_cpu_cfs_throttled_periods_total{
      namespace="shop", container="api"}[5m]))
  / sum by (pod) (rate(container_cpu_cfs_periods_total{
      namespace="shop", container="api"}[5m]))'
{pod="api-7c9d8b6f5-k2xqp"} => 0.34 @[1700000000.000]
{pod="api-7c9d8b6f5-w8ndz"} => 0.31 @[1700000000.000]`
        }
      ],
      fix: {
        file: 'deployment.yaml', lang: 'diff',
        title: L('CPU-Limit entfernen, Request anheben', 'Remove the CPU limit, raise the request'),
        tradeoff: L('Ohne CPU-Limit regelt bei Knappheit nur noch das Verhältnis der Requests (`cpu.weight`). Wo Limits vorgeschrieben sind: ganze Kerne wählen und die Thread-Zahl daran ausrichten.', 'Without a CPU limit, only the ratio of requests (`cpu.weight`) arbitrates under contention. Where limits are mandated: pick whole cores and align the thread count with them.'),
        src: R` resources:
   requests:
-    cpu: 250m
+    cpu: 500m
     memory: 512Mi
   limits:
-    cpu: 500m
     memory: 512Mi`
      },
      alert: 'pod.throttle'
    },

    /* ----------------------------------------------------------------- F4 */
    {
      id: 'f4', tag: 'F4', finding: true,
      short: L('504 am ALB', '504 at the ALB'),
      title: L('504 am Load Balancer, die Pods wirken gesund, Skalieren verschlimmert es', '504s at the load balancer while pods look healthy and scaling makes it worse'),
      symptom: 'edge.lsn', cause: 'data.pg',
      verdict: {
        symptom: L('Der ALB antwortet mit 504. Die Readiness ist grün, und jeder Scale-out des HPA erhöht die Fehlerquote.', 'The ALB answers with 504. Readiness is green, and every HPA scale-out raises the error rate.'),
        cause: L('Jeder Pod hält einen eigenen Pool: 12 Pods mit je 20 Verbindungen wollen 240, `max_connections` steht auf 200. Requests warten, bis der ALB aufgibt.', 'Each pod keeps its own pool: 12 pods with 20 connections each want 240, while `max_connections` is 200. Requests wait until the ALB gives up.'),
        fix: L('PgBouncer mit Transaction Pooling zwischen Dienst und PostgreSQL. Der Pool richtet sich nach der Datenbank, nicht nach der Pod-Zahl.', 'PgBouncer with transaction pooling between service and PostgreSQL. The pool follows the database, not the pod count.'),
        alert: L('Belegte Verbindungen über 80 % von `max_connections` für 5 Minuten (postgres_exporter).', 'Connections in use above 80 % of `max_connections` for 5 minutes (postgres_exporter).')
      },
      hops: [
        {
          at: 'edge.lsn',
          title: L('Anfrage erreicht den ALB', 'Request reaches the ALB'),
          note: L('Der ALB leitet weiter und wartet höchstens 60 s auf das erste Byte der Antwort: sein Idle-Timeout.', 'The ALB forwards the request and waits at most 60 s for the first response byte: its idle timeout.'),
          pkt: pClient
        },
        {
          at: 'vpc.sg', newFlow: true,
          title: L('ALB zum Pod', 'ALB to the pod'),
          note: L('Der Pod gilt als bereit. `/readyz` prüft den Prozess, nicht die Datenbank.', 'The pod counts as ready. `/readyz` checks the process, not the database.'),
          pkt: pAlbPod
        },
        {
          at: 'pod.ctr', newFlow: true,
          title: L('Handler braucht eine Datenbank-Verbindung', 'Handler needs a database connection'),
          note: L('In diesem Befund spricht der Dienst direkt mit PostgreSQL, ohne Pooler. Der Pool des Pods ist leer, also öffnet er eine neue Verbindung.', 'In this finding the service talks to PostgreSQL directly, without a pooler. The pod’s pool is empty, so it opens a new connection.'),
          pkt: { src: '10.0.21.14:44120', dst: '10.0.8.10:5432', proto: 'TCP', tls: tlsDb, nat: none, l7: ['StartupMessage user=shop database=shop'], t: '21 ms' }
        },
        {
          at: 'data.pg', via: 'B', flag: 'fail',
          title: L('PostgreSQL lehnt ab', 'PostgreSQL refuses'),
          note: L('`max_connections = 200`, drei davon reserviert. Die Antwort lautet `FATAL: sorry, too many clients already`. Der Handler wartet weiter auf seinen Pool.', '`max_connections = 200`, three of them reserved. The answer is `FATAL: sorry, too many clients already`. The handler keeps waiting for its pool.'),
          pkt: { src: '10.0.21.14:44120', dst: '10.0.8.10:5432', proto: 'TCP', tls: tlsDb, nat: none, l7: ['ErrorResponse 53300 too_many_connections'], t: '23 ms' }
        },
        {
          at: 'edge.lsn', via: 'B', flag: 'warn', newFlow: true,
          title: L('Idle-Timeout: 504', 'Idle timeout: 504'),
          note: L('Nach 60 s ohne Antwort beendet der ALB die Verbindung zum Ziel und meldet dem Client 504. Skaliert der HPA jetzt hoch, bringt jeder neue Pod 20 weitere Verbindungswünsche mit.', 'After 60 s without a response the ALB closes the connection to the target and returns 504 to the client. If the HPA scales out now, every new pod brings another 20 connection requests.'),
          pkt: { src: '198.51.100.10:443', dst: '192.0.2.44:51514', proto: 'TCP', tls: tlsClient, nat: none, l7: ['HTTP/1.1 504 Gateway Time-out'], t: '60018 ms' }
        }
      ],
      steps: [
        { k: 'symptom', plate: 'edge', hop: 4, title: L('504 am Load Balancer', '504 at the load balancer'), text: L('`HTTPCode_ELB_504_Count` steigt. Der ALB hat 60 s auf das erste Byte der Antwort gewartet und aufgegeben.', '`HTTPCode_ELB_504_Count` rises. The ALB waited 60 s for the first response byte and gave up.') },
        { k: 'decoy', plate: 'pod', hop: 1, title: L('Die Pods sehen gesund aus', 'The pods look healthy'), text: L('Readiness grün, kaum Restarts, CPU moderat. Der HPA skaliert trotzdem hoch, und mit jedem neuen Pod steigt die Fehlerquote.', 'Readiness green, hardly any restarts, moderate CPU. The HPA scales out regardless, and the error rate rises with every new pod.') },
        { k: 'p1', plate: 'pod', hop: 1, title: L('Was macht der HPA?', 'What is the HPA doing?'), text: L('Zwölf Replicas statt vier. Mehr Pods bedeuten mehr Verbindungspools, nicht mehr Datenbank.', 'Twelve replicas instead of four. More pods mean more connection pools, not more database.') },
        { k: 'p2', plate: 'pod', hop: 2, title: L('Was sagt die Anwendung?', 'What does the application say?'), text: L('Im Log steht die eigentliche Fehlermeldung von PostgreSQL. Die Readiness-Probe prüft die Datenbank nicht, also bleibt der Pod im Dienst.', 'The log holds the actual PostgreSQL error. The readiness probe does not check the database, so the pod stays in rotation.') },
        { k: 'cause', plate: 'data', hop: 3, title: L('Ursache: `max_connections` erreicht', 'Cause: `max_connections` reached'), text: L('197 Client-Backends bei `max_connections = 200`, die meisten davon `idle`. Die Pools halten Verbindungen fest, die gerade niemand nutzt.', '197 client backends at `max_connections = 200`, most of them `idle`. The pools hold on to connections nobody is using.') },
        { k: 'fix', plate: 'data', hop: 3, title: L('Fix und Frühwarnung', 'Fix and early alert'), text: L('PgBouncer im Transaction Pooling: viele Client-Verbindungen, wenige Server-Verbindungen. Der Alert meldet 80 % Belegung, bevor die erste Verbindung scheitert.', 'PgBouncer in transaction pooling: many client connections, few server connections. The alert reports 80 % usage before the first connection fails.') }
      ],
      probes: [
        {
          plate: 'pod', title: L('Stand des HPA', 'HPA state'),
          read: L('12 Replicas, je 20 Verbindungen im Pool: 240 Wünsche an die Datenbank.', '12 replicas with a pool of 20 each: 240 requests towards the database.'),
          src: R`$ kubectl -n shop get hpa api
NAME   REFERENCE        TARGETS        MINPODS   MAXPODS   REPLICAS   AGE
api    Deployment/api   cpu: 71%/60%   4         16        12         9d`
        },
        {
          plate: 'pod', title: L('Fehlermeldungen im Log', 'Errors in the log'),
          read: L('Die Anwendung kennt den Grund; die Readiness-Probe fragt nur nicht danach.', 'The application knows the reason; the readiness probe just does not ask.'),
          src: R`$ kubectl -n shop logs -l app=api --since=5m --tail=-1 \
    | grep -c 'too many clients'
318`
        },
        {
          plate: 'data', title: L('Verbindungen in PostgreSQL', 'Connections in PostgreSQL'),
          read: L('197 von 200 belegt, 171 davon `idle`: Die Pools horten Verbindungen.', '197 of 200 in use, 171 of them `idle`: the pools are hoarding connections.'),
          src: R`$ psql "host=db.internal.example dbname=shop user=postgres" -c "
    SELECT state, count(*) FROM pg_stat_activity
    WHERE backend_type = 'client backend'
    GROUP BY 1 ORDER BY 2 DESC;"
        state        | count
---------------------+-------
 idle                |   171
 active              |    19
 idle in transaction |     7
(3 rows)`
        }
      ],
      fix: {
        file: 'pgbouncer.ini', lang: 'ini',
        title: L('PgBouncer mit Transaction Pooling', 'PgBouncer with transaction pooling'),
        tradeoff: L('Transaction Pooling teilt Server-Verbindungen zwischen Transaktionen: Session-Zustand wie `SET`, Advisory Locks oder `LISTEN` trägt nicht mehr. Prepared Statements auf Protokollebene brauchen PgBouncer ab 1.21 mit `max_prepared_statements`.', 'Transaction pooling shares server connections between transactions: session state such as `SET`, advisory locks or `LISTEN` no longer carries over. Protocol-level prepared statements need PgBouncer 1.21 or later with `max_prepared_statements`.'),
        src: R`[databases]
shop = host=db.internal.example port=5432 dbname=shop

[pgbouncer]
listen_port = 6432
pool_mode = transaction
max_client_conn = 2000
default_pool_size = 40
max_db_connections = 120
max_prepared_statements = 200`
      },
      alert: 'data.pgconn'
    }
  ];

  var stepKinds = {
    symptom: L('Symptom', 'Symptom'),
    decoy: L('Falsche Fährte', 'Red herring'),
    p1: L('Messung 1', 'Probe 1'),
    p2: L('Messung 2', 'Probe 2'),
    cause: L('Messung 3 und Ursache', 'Probe 3 and cause'),
    fix: L('Fix und Frühwarnung', 'Fix and early alert')
  };

  /* ---------------------------------------------------------- principles */
  var principles = [
    {
      title: L('Eine Quelle der Wahrheit für das Netz', 'One source of truth for the network'),
      stance: L('CIDRs, Zonen und Subnetze stehen an genau einer Stelle.', 'CIDRs, zones and subnets live in exactly one place.'),
      cons: L('`network.auto.tfvars.json` speist Terraform, das Ansible-Inventar und die Dokumentation. Wer ein Subnetz ändert, ändert eine Datei und sieht den ganzen Plan.', '`network.auto.tfvars.json` feeds Terraform, the Ansible inventory and the documentation. Whoever changes a subnet changes one file and sees the whole plan.')
    },
    {
      title: L('Symptom und Ursache trennen', 'Separate symptom from cause'),
      stance: L('Der Ort, an dem etwas auffällt, ist selten der Ort, an dem es entsteht.', 'Where something shows up is rarely where it originates.'),
      cons: L('Runbooks beginnen mit dem Pfad der Anfrage, nicht mit einem Dashboard. Jede Ebene hat eigene Signale, damit sich ein Verdacht ebenenweise ausschließen lässt.', 'Runbooks start with the request path, not with a dashboard. Every layer has its own signals so a suspicion can be ruled out layer by layer.')
    },
    {
      title: L('Jede Grenze bekommt eine Kennzahl', 'Every limit gets a metric'),
      stance: L('Quellports, `max_connections`, `cpu.max`, conntrack: Harte Grenzen sind Architektur, keine Voreinstellung.', 'Source ports, `max_connections`, `cpu.max`, conntrack: hard limits are architecture, not defaults.'),
      cons: L('Zu jeder Grenze gehören ein Messwert und ein Alert, der vor dem Anschlag auslöst. Die vier Befunde oben sind genau solche Grenzen.', 'Each limit comes with a measurement and an alert that fires before the stop is hit. The four findings above are exactly such limits.')
    },
    {
      title: L('Kleine, überprüfbare Änderungen', 'Small, reviewable changes'),
      stance: L('Was sich nicht reviewen lässt, lässt sich nachts auch nicht zurückrollen.', 'What cannot be reviewed cannot be rolled back at night either.'),
      cons: L('Der Plan steht im Pull Request, angewendet wird nur aus der Pipeline. Drift fällt beim nächsten Plan auf statt beim nächsten Vorfall.', 'The plan sits in the pull request, and apply only runs from the pipeline. Drift shows up at the next plan instead of the next incident.')
    },
    {
      title: L('KI mit Leitplanken', 'AI with guardrails'),
      stance: L('KI-Assistenz beschleunigt Entwürfe, nicht Entscheidungen.', 'AI assistance speeds up drafts, not decisions.'),
      cons: L('Generierter Code geht denselben Weg wie jeder andere: Review, Tests, Plan-Diff, Policy-Checks. Zugangsdaten und `apply` bleiben außerhalb ihrer Reichweite.', 'Generated code takes the same route as any other: review, tests, plan diff, policy checks. Credentials and `apply` stay out of its reach.')
    }
  ];

  /* --------------------------------------------------------------- depth */
  var depth = {
    edge: {
      q: L('Wer beendet TLS, und was sieht das Ziel?', 'Who terminates TLS, and what does the target see?'),
      looks: [
        { c: 'HTTPCode_ELB_5XX_Count / HTTPCode_Target_5XX_Count', t: L('Fehler des Load Balancers von Fehlern der Ziele trennen.', 'Separate load balancer errors from target errors.') },
        { c: 'TargetResponseTime p50, p99', t: L('Median und Rand getrennt lesen; ein Mittelwert verdeckt beides.', 'Read median and tail separately; a mean hides both.') },
        { c: 'X-Forwarded-For', t: L('Nimmt die Anwendung die Client-Adresse aus dem Header oder aus dem Socket?', 'Does the application take the client address from the header or from the socket?') }
      ]
    },
    vpc: {
      q: L('Welche Route, welche Regel, welcher Ausgang?', 'Which route, which rule, which exit?'),
      looks: [
        { c: 'aws_route_table.private', t: L('Der Ausgang entscheidet sich am Subnetz der Quelle, nicht am Ziel.', 'The exit is decided by the source subnet, not by the destination.') },
        { c: 'referenced_security_group_id', t: L('Gruppen referenzieren statt CIDRs eintragen; so übersteht die Regel jede Umadressierung.', 'Reference groups instead of entering CIDRs; that way the rule survives any re-addressing.') },
        { c: 'ErrorPortAllocation', t: L('NAT-Metriken je Gateway und Zone lesen, nie als Summe.', 'Read NAT metrics per gateway and zone, never as a sum.') }
      ]
    },
    node: {
      q: L('Was macht der Kernel mit dem Paket?', 'What does the kernel do with the packet?'),
      looks: [
        { c: 'conntrack -S', t: L('Zähler vor Füllstand: `insert_failed`, `drop`, `early_drop`.', 'Counters before fill level: `insert_failed`, `drop`, `early_drop`.') },
        { c: 'iptables-save -t nat | grep KUBE-SVC', t: L('Welche Endpoints stehen tatsächlich hinter der ClusterIP?', 'Which endpoints really sit behind the ClusterIP?') },
        { c: 'ip rule', t: L('Policy-Routing des VPC CNI: Über welches ENI verlässt der Pod den Node?', 'VPC CNI policy routing: through which ENI does the pod leave the node?') }
      ]
    },
    pod: {
      q: L('Welche Grenzen sieht der Prozess wirklich?', 'Which limits does the process actually see?'),
      looks: [
        { c: '/sys/fs/cgroup/cpu.max, cpu.stat', t: L('Quota, Periode und `nr_throttled` statt eines gemittelten Graphen.', 'Quota, period and `nr_throttled` instead of an averaged graph.') },
        { c: '/etc/resolv.conf', t: L('`ndots`, Suchdomänen, Nameserver: Was fragt der Resolver tatsächlich an?', '`ndots`, search domains, name server: what does the resolver actually ask?') },
        { c: 'kubectl get endpointslices', t: L('Sind die Endpoints bereit, und in welcher Zone liegen sie?', 'Are the endpoints ready, and which zone are they in?') }
      ]
    },
    data: {
      q: L('Wer hält welche Verbindung, und wie lange?', 'Who holds which connection, and for how long?'),
      looks: [
        { c: 'pg_stat_activity', t: L('Nach `state` gruppieren: Viele `idle` heißt, Pools horten.', 'Group by `state`: many `idle` means pools are hoarding.') },
        { c: 'SHOW POOLS;', t: L('In PgBouncer sind wartende Clients (`cl_waiting`) das früheste Signal.', 'In PgBouncer, waiting clients (`cl_waiting`) are the earliest signal.') },
        { c: 'max_connections', t: L('Gegen die Summe aller Pools rechnen, mit dem Maximum des HPA statt mit dem Normalzustand.', 'Check against the sum of all pools, using the HPA maximum rather than the normal state.') }
      ]
    }
  };

  window.P9 = {
    ui: ui,
    plates: plates,
    code: code,
    signals: signals,
    costs: costs,
    scenarios: scenarios,
    stepKinds: stepKinds,
    principles: principles,
    depth: depth
  };
})();
