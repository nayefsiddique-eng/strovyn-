-- Grant explicit service_role access to Featured Connections tables
GRANT ALL ON TABLE public.featured_connections TO service_role;
GRANT ALL ON TABLE public.featured_connections_audit_log TO service_role;
